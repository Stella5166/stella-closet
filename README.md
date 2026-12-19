# Stella Closet

Turn a photo of yourself and clothing product images into an English wardrobe you can open offline. Switch between front, side and back views, save outfits, plan your week and play five styling games.

**[Open the app](https://stella5166.github.io/stella-closet/)** · **[Download the offline app](https://github.com/Stella5166/stella-closet/releases/latest/download/Stella-Closet.html)** · **[Make your own repository](https://github.com/Stella5166/stella-closet/generate)** · **[Get the Codex skill](https://github.com/Stella5166/stella-closet/releases/latest/download/stella-closet.zip)**

## Try it first

[Open the male model demo](https://stella5166.github.io/stella-closet/?model=man&v=1.2.0). Tap **Front**, **Side** and **Back**. The [main demo](https://stella5166.github.io/stella-closet/?v=1.2.0) opens with a different model. Both work without installing anything.

## Make your own wardrobe

You need Codex with image generation and Python 3 available in its workspace. No coding or separate API key is required for this workflow.

1. [Download the Skill ZIP](https://github.com/Stella5166/stella-closet/releases/latest/download/stella-closet.zip). Unzip it and put the **stella-closet** folder inside **.agents/skills** in your home directory. The [Codex skill path](https://developers.openai.com/codex/skills/) should end in `.agents/skills/stella-closet/SKILL.md`.
2. Start a new Codex session. Attach one clear photo of yourself, ideally full length, and a product image for each garment. Use JPEG, PNG or WebP. You can skip the personal photo and ask for a sample male or female model.
3. Paste this request.

> $stella-closet Use my photo and the attached product images to create a business outfit. Generate front, side and back views and give me the finished offline HTML file.

4. Download the HTML file Codex returns and open it in a browser. To try another outfit, attach the new products in the same conversation and ask Codex to reuse the original photo.

The Skill creates views for the requested combinations. Other combinations show a product board until you generate their views. Fit and hidden details are estimates.

## Start from the app instead

Open the top-right menu and choose **AI try-on**. Select a photo or sample model, upload one product or select **Current outfit**, then choose **Download try-on request**. Attach `stella-tryon.json` to Codex and ask `$stella-closet` to build it. The website prepares the request locally. Codex generates the images.

**Privacy** — The request contains photos. Sending it to Codex shares them for processing. The HTML includes garment images and generated likenesses. Keep both files private. Use only photos you have permission to use.

## Customize your copy

Use **Add piece** to expand the catalog or **Add outfit views** if you already have three photos. Choose **Download closet** before refreshing to keep added images. Saved looks, favorites, wear history and game progress stay in the original browser.

## What to try

- Tap **Today** for outfit ideas, then try **Shuffle** with warm or cool colors.
- Save a combination, open **Outfits** and log it with **Wear today**. On mobile, look under **More**.
- Play **Style spin**, **Style duel**, **Match the look**, **Bali daily** or **One piece, three looks**.
- Try zoom, undo, sound, reduced motion, favorites, size filters and search.

## Develop

Python 3 builds the entire app without a package install.

```sh
python3 stella-closet/scripts/build.py --title "Weekend Studio" --lang en --out my-closet.html
```

See [how the app works](stella-closet/references/architecture.md) for the asset format, layer geometry, game rules and persistence model. Edit the skill sources and rebuild the public sample with `python3 stella-closet/scripts/build.py --force --out docs/index.html`. Publish the docs folder using GitHub Pages. Never put a personal export there.

For the browser checks, install Python Playwright and Chromium, then run `python3 tests/smoke.py` and `python3 tests/tryon.py`. Set CHANNEL=chrome to use installed Chrome.

The sample is provided for creating your own closets. Replace the Stella logo with your own artwork before releasing a separately branded product. The bundled Inter subset is covered by [its font license](stella-closet/assets/inter-OFL.txt).
