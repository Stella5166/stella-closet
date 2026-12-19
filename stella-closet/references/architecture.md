# Anatomy of the closet

The builder inlines the template, artwork, translations, font and code. Browser code reads the wardrobe JSON, installs sparse item IDs and then runs the closet renderer. The initial outfit uses 63, 33 and 67. Storage is per browser and origin. Export embeds the catalog, added photos, current outfit, title and language with a new storage key. Calendar, game progress, favorites and saved combinations stay in the original browser. File URL persistence varies by browser.

## Personalization

See [single-reference generation](tryon.md) for AI try-on. assets/tryon.js prepares local requests and displays a PNG sheet through three SVG viewports. scripts/tryon.py packages generated sheets by sorted product IDs in config.sheets. Personal product IDs start at 72. The male demo uses ID 4 and ?model=man. Only Codex performs generation.

The menu also accepts a single garment image or three already dressed photos. Each three-photo set is keyed by sorted item IDs. Tap a different item to return to the board. Export before leaving. A custom pack can also supply transparent garment layers for arbitrary combinations.

```sh
python3 stella-closet/scripts/build.py --pack private/pack.json --out private/closet.html
```

A minimal private pack uses paths relative to the JSON file.

```json
{
  "start": [72, 33],
  "pieces": [
    {"id":72, "name":"蓝色衬衫", "en":"Blue shirt", "slot":"T", "size":"M", "picture":"shirt.webp"}
  ]
}
```

Packs extend or override the catalog. Keep existing slots stable. New IDs start at 72. T, B, D, outer, W and G represent tops, bottoms, dresses, outer layers and two wrist accessory slots. Use plain text and trusted, locally prepared artwork. Strip source metadata before packaging. Browser imports re-encode the selected images. Builder imports preserve the file bytes.

## Three-view pipeline

1. For a full layered pack, set the top-level base field to a 1536 × 1024 PNG of a clothed model or dress form. Center the front, side and rear at x coordinates 275, 752 and 1252. Keep lighting, pose, scale and camera height fixed.
2. For every garment in the look add a views array of three transparent 410 × 1024 WebP paths in the same order. Use a common ground line. Fit each to the corresponding base crop. Include foreground occlusion where hands or hair overlap fabric. Do not embed a face in a clothing layer.
3. Full outfit photos take precedence. The stock three-view sheet is exclusive to the original sample combination and disabled for custom packs. With a base and all needed garment layers, plainFigure sorts layers and fitted applies a shared contour map. Otherwise board shows the available product shots. These are fixed angles, with no 3D reconstruction or body measurement.
4. Check shoulders, collars, sleeve overlap, waistband, hip outline, hems, hand occlusion and light fringes in all views. Check a cardigan over both tops and dresses. Use original mode to isolate contour effects.

## Behavior and extension points

- assets/catalog.json carries stable IDs, categories, review flags and HSL-like color samples. tone contains hue, lightness and RGB channel spread. assets/pictures.json maps IDs to base64 WebP thumbnails. The three review entries are staged candidates.
- assets/studio.js handles imports, local export, board rendering and custom views. assets/closet.js owns pick, render, preview, angleControls, filters, local storage, bilingual text, gestures, animation and sound. The browser requires interaction before sound. Reduced motion is respected.
- Keep slot rules and color choices aligned when replacing sample items. Daily suggestions use dailyCloset, extraPants and recent wear history. Shuffle uses curated palettes. Update briefs, startRoll pools, match and duel candidates when changing IDs. A lock excludes that slot from rerolling. Three-look collections require different partners.
- assets/body.html and closet.css define the responsive shell. The stage renders on each visual change. The rack reuses tiles on simple selection changes. The mobile menu holds secondary actions. Keep English and Chinese labels in sync.
- A local creator can prepare order or photo candidates offline, assign review flags and populate the pack. Account access, purchase scraping, automatic image segmentation, social publishing and transfer to a phone are outside the app. For social demos, start fully dressed and use recorded taps, then show the available fixed angles. GIF and Apple Live Photo require separate export workflows.
