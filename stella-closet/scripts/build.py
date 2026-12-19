"""Build a network-free wardrobe. Local customizations never change the sample."""
import argparse, base64, json, re, uuid
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / "assets"

def read(name):
    return (ASSETS / name).read_text(encoding="utf8")

def encode(data):
    return base64.b64encode(data).decode("ascii")

def clean(value):
    if not isinstance(value, str) or re.search(r"""[<>"'&]""", value):
        raise ValueError("Use plain text without HTML characters")
    return value

def build(args, generated=None):
    pictures = json.loads(read("pictures.json"))
    pieces = {p["id"]: p for p in json.loads(read("catalog.json"))}
    for i,p in pieces.items():
        p["picture"] = pictures[str(i)]
    base = ""
    start = [63,33,67]
    if args.pack:
        root = args.pack.parent
        data = json.loads(args.pack.read_text(encoding="utf8"))
        def image(path, kind):
            raw = (root / path).read_bytes()
            if not (raw.startswith(b"\x89PNG") if kind=="png" else raw[:4]==b"RIFF" and raw[8:12]==b"WEBP"):
                raise ValueError("Expected "+kind+" for "+path)
            return encode(raw)
        if data.get("base"):
            base = "data:image/png;base64,"+image(data["base"],"png")
        for row in data.get("pieces",[]):
            i = row["id"]
            if type(i)!=int or (i not in pieces and not 72<=i<=9999):
                raise ValueError("Use an existing slot or a new ID from 72 to 9999")
            p = pieces.setdefault(i,dict(id=i, size="M",tone=[0,50,0]))
            for key in ("name","en","slot","size","brand","note"):
                if key in row:
                    if key=="slot" and key in p and p[key]!=row[key]:
                        raise ValueError("Keep the existing slot for styling rules")
                    p[key]=clean(row[key])
            if "picture" in row:
                p["picture"]=image(row["picture"],"webp")
            if "views" in row:
                if len(row["views"])!=3 or not base:
                    raise ValueError("Three transparent WebP views and a base PNG are required")
                p["views"]=[[0,0,410,1024,image(f,"webp")] for f in row["views"]]
            if p.get("slot") not in ("T","B","D","outer","W","G") or not all(p.get(k) for k in ("name","en","picture")):
                raise ValueError("Incomplete piece "+str(i))
        start=data.get("start",start)
        if not isinstance(start,list) or not all(type(i)==int and i in pieces for i in start):
            raise ValueError("Unknown starting piece")
    sheet = encode((ASSETS/"studio.png").read_bytes()) if not args.pack else ""
    sheets={}
    if not args.pack:
        pieces[4]=dict(id=4,name="墨绿针织短袖",en="Forest knit polo",slot="T",
                       size="M",tone=[145,20,40],mime="png",picture=encode((ASSETS/"polo.png").read_bytes()))
        sheets["4"]=encode((ASSETS/"mens.png").read_bytes())
    if generated:
        incoming, custom, start=generated
        pieces.update({p["id"]:p for p in incoming})
        sheets.update(custom)
    config=dict(sheet=sheet,sheets=sheets,id=str(uuid.uuid4()) if generated or args.pack or args.title!="Stella Closet" else "studio",
                title=clean(args.title),lang=args.lang,start=start,base=base,
                pieces=list(pieces.values()),strings=json.loads(read("strings.json")))
    logo=encode((ASSETS/"logo.png").read_bytes())
    payload=json.dumps(config,ensure_ascii=False,separators=(",",":")).replace("<",r"\u003c")
    html='''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#7a1c2e">
<title>'''+config['title']+'</title><link rel="icon" href="data:image/png;base64,'+logo+'"><style>'+read("closet.css").replace("{{INTER}}",encode((ASSETS/"inter.woff2").read_bytes()))+'</style></head><body>'+read("body.html").replace("{{LOGO}}",logo)+'''
<script id="wardrobe" type="application/json">'''+payload+'</script><script>'+read("studio.js")+read("tryon.js")+read("closet.js")+'</script></body></html>'
    args.out.parent.mkdir(exist_ok=True,parents=True)
    with args.out.open("w" if args.force else "x",encoding="utf8") as f:
        f.write(html)
    print(args.out,len(pieces),"pieces")

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--title",default="Stella Closet")
    ap.add_argument("--lang",choices=["en","zh"],default="en")
    ap.add_argument("--pack",type=Path)
    ap.add_argument("--out",type=Path,default=Path("my-closet.html"))
    ap.add_argument("--force",action="store_true")
    build(ap.parse_args())
