"""Bridge between a Codex image-edit session and the offline wardrobe."""
import argparse
import base64
import json
import struct
from pathlib import Path

from build import build, clean, encode

FORMATS = {"png": b"\x89PNG\r\n\x1a\n", "jpeg": b"\xff\xd8\xff", "webp": b"RIFF"}
SLOTS = ("T", "B", "D", "outer", "W", "G")
MODELS = ("reference", "man", "woman")


def kind(raw):
    for typ, signature in FORMATS.items():
        if raw.startswith(signature) and (typ != "webp" or raw[8:12] == b"WEBP"):
            return typ
    raise ValueError("Expected a PNG, JPEG or WebP image")


def unpack(request, directory):
    data = json.loads(request.read_text(encoding="utf8"))
    if data.get("format") != "stella-tryon-1" or data["model"] not in MODELS:
        raise ValueError("Unknown try-on request")
    if not 1 <= len(data["products"]) <= 6:
        raise ValueError("Choose one outfit with up to six pieces")
    directory.mkdir(parents=True, exist_ok=False, mode=0o700)
    def save(label, url):
        raw = base64.b64decode(url.split(",", 1)[1], validate=True)
        filename = label + "." + kind(raw)
        (directory / filename).write_bytes(raw)
        return filename
    ref = save("reference", data["reference"]) if data.get("reference") else None
    if not ref and data["model"] == "reference":
        raise ValueError("Missing reference photo")
    products = []
    for i, row in enumerate(data["products"]):
        if row["slot"] not in SLOTS:
            raise ValueError("Unknown garment category")
        products.append(dict(slot=row["slot"], file=save(f"product-{i}",row["photo"])))
    plan = dict(model=data["model"], reference=ref, products=products)
    (directory / "plan.json").write_text(json.dumps(plan,indent=2),encoding="utf8")
    print(json.dumps(plan))


def compile_looks(manifest, out, lang, title):
    """Only read manifests composed locally by the skill, never untrusted file paths."""
    plan = json.loads(manifest.read_text(encoding="utf8"))
    root = manifest.parent.resolve()
    def read(filename):
        path = (root / filename).resolve()
        if root not in path.parents or not path.is_file():
            raise ValueError("Images must be in the project directory")
        return path.read_bytes()
    pieces, sheets = [], {}
    for i, row in enumerate(plan["products"],72):
        raw = read(row["file"])
        if row["slot"] not in SLOTS or not row["name"].strip() or not row["en"].strip():
            raise ValueError("Supply name, en and slot for each product")
        pieces.append(dict(id=i, slot=row["slot"], name=clean(row["name"]),
                           en=clean(row["en"]), size=clean(row.get("size","—")),
                           picture=encode(raw), mime=kind(raw), tone=[0,50,0]))
    if not pieces or not plan["looks"]:
        raise ValueError("At least one product and one look required")
    for look in plan["looks"]:
        ids=look["products"]
        if not ids or any(type(i)!=int or not 0<=i<len(pieces) for i in ids):
            raise ValueError("Unknown product index")
        slots={pieces[i]["slot"] for i in ids}
        if len(slots)!=len(ids) or ("D" in slots and slots.intersection({"T","B"})):
            raise ValueError("Split alternatives into separate looks")
        key="-".join(str(i+72) for i in sorted(ids))
        if key in sheets:
            raise ValueError("Duplicate look")
        raw=read(look["sheet"])
        if kind(raw)!="png" or raw[12:16]!=b"IHDR":
            raise ValueError("Expected a PNG triptych")
        w,h=struct.unpack(">II",raw[16:24])
        if h<640 or not 1.25<=w/h<=1.85:
            raise ValueError("Use a landscape three-column sheet, ideally 1536 by 1024")
        sheets[key]=encode(raw)
    start=[i+72 for i in plan["looks"][0]["products"]]
    options=argparse.Namespace(pack=None,out=out,lang=lang,title=title,force=False)
    build(options,generated=(pieces,sheets,start))


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    cmd=parser.add_subparsers(dest="action",required=True)
    unpacker=cmd.add_parser("unpack")
    unpacker.add_argument("request",type=Path)
    unpacker.add_argument("directory",type=Path)
    maker=cmd.add_parser("build")
    maker.add_argument("manifest",type=Path)
    maker.add_argument("--out",required=True,type=Path)
    maker.add_argument("--lang",choices=["en","zh"],default="en")
    maker.add_argument("--title",default="My Closet")
    args=parser.parse_args()
    if args.action=="unpack":
        unpack(args.request,args.directory)
    else:
        compile_looks(args.manifest,args.out,args.lang,args.title)
