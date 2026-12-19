# Stella Closet

Build a virtual wardrobe in English or Chinese. Try an outfit, plan what to wear and play five styling games. The viewer runs offline in one HTML file. Generating new views requires an image-capable Codex session.

**[Open the app](https://stella5166.github.io/stella-closet/)** · **[Download the offline app](https://github.com/Stella5166/stella-closet/releases/latest/download/Stella-Closet.html)** · **[Make your own repository](https://github.com/Stella5166/stella-closet/generate)** · **[Get the Codex skill](https://github.com/Stella5166/stella-closet/releases/latest/download/stella-closet.zip)**

## AI try-on · 一张照片试穿

[Open the male model demo](https://stella5166.github.io/stella-closet/?model=man&v=1.1.0) and switch between Front, Side and Back.

Install the skill as described below. Attach one photo of yourself and product photos directly in Codex. A full-length photo helps. You can also request a male or female sample model. Try this prompt

> $stella-closet 用我上传的人物照和商品图生成正面、侧面、背面试穿图，做成可以离线打开的中文衣橱。

Alternatively open **AI try-on** in the app, choose a model and a product or current outfit, then attach the downloaded request to Codex. The site keeps photos local. The request contains your images and sharing it with Codex sends them for processing. Keep it private. Generated views approximate fit and hidden details. The skill packages each requested outfit. New combinations need a new generation.

## Make it yours

1. Open the app. Use the top-right menu to switch languages or choose **Add piece**.
2. Pick an outfit. Optionally choose **Add outfit views** to attach your own front, side and back photos.
3. Enter a name in the menu and choose **Download closet**. Open that file in a browser. Download again after adding photos, before you refresh.

The starter includes 58 available pieces and three awaiting review. Sizes are examples. The opening teal outfit includes three AI-generated garment views. Other combinations use the actual item thumbnails until you provide matching views or a layered pack. Use Undo to revisit the previous look.

**Privacy.** The app processes images on your device. Anyone who receives your downloaded HTML can see all embedded photos. Keep that copy private. Saved looks, favorites, wear history and game progress use browser storage and do not transfer with the exported file.

## What to try

- Tap **Today** for outfit ideas, then try **Shuffle** with warm or cool colors.
- Save a combination, open **Outfits** and log it with **Wear today**. On mobile, look under **More**.
- Play **Style spin**, **Style duel**, **Match the look**, **Bali daily** or **One piece, three looks**.
- Try zoom, undo, sound, reduced motion, favorites, size filters and bilingual search.

## Use with Codex

Unzip the skill into `~/.codex/skills/` so that `stella-closet/SKILL.md` is directly inside the skills directory. Start a new session and ask

> Use $stella-closet to make a Chinese wardrobe called Weekend Studio and give me the offline HTML.

## Develop

Python 3 builds the entire app without a package install.

```sh
python3 stella-closet/scripts/build.py --title "Weekend Studio" --lang en --out my-closet.html
```

See [how the app works](stella-closet/references/architecture.md) for the asset format, layer geometry, game rules and persistence model. Edit the skill sources and rebuild the public sample with `python3 stella-closet/scripts/build.py --force --out docs/index.html`. Publish the docs folder using GitHub Pages. Never put a personal export there.

For the browser checks, install Python Playwright and Chromium, then run `python3 tests/smoke.py` and `python3 tests/tryon.py`. Set CHANNEL=chrome to use installed Chrome.

The sample is provided for creating your own closets. Replace the Stella logo with your own artwork before releasing a separately branded product. The bundled Inter subset is covered by [its font license](stella-closet/assets/inter-OFL.txt).
