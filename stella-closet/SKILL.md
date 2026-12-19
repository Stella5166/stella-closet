---
name: stella-closet
description: Create an English offline wardrobe with AI front, side and back virtual try-on from one person photo and product images. Use for personal styling, male or female model generation, stella-tryon.json requests, outfit planning, and dress-up games.
---

# Stella Closet

Resolve SKILL_DIR to the directory containing this file. Return a working HTML file. Write all app content, garment names, instructions and filenames in English. Preserve proper names. Preserve existing closets by building to new filenames.

## When given product images or a try-on request

Run [the photo workflow](references/tryon.md) automatically. Accept one personal photo once plus product images, or a request downloaded from the app. Generate the three angles with the native image tool and package them yourself. Never ask users to write a manifest or photograph themselves wearing each outfit. Reuse their original reference when changing clothes. Offer the stock adult male or a generated adult female if they prefer a sample model. Never substitute a sample silently.

Keep references and personalized outputs private. Explain that unseen details and fit are estimates. If generation is unavailable, disclose that limitation and offer a product board. Never label a board as a generated try-on.

## When asked for a starting project or demo

The bundled Python 3 builder creates a working sample wardrobe with games and two demonstration looks.

```sh
python3 "$SKILL_DIR/scripts/build.py" --out ./my-closet.html --title "My Closet" --lang en
```

For custom catalogs, layers or game changes see [architecture](references/architecture.md). Treat purchases as candidates until confirmed, exclude returns and check duplicate colorways. Keep sample sizes separate from real measurements. Explain that they should download the closet before refreshing after adding photos.

Test offline opening, selecting a garment, saving and restoring a look, and switching angles on generated looks. Report any checks you could not run.
