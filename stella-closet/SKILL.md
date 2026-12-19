---
name: stella-closet
description: Build or customize a standalone bilingual virtual wardrobe with garment photos, three-view outfit previews, a wear calendar, suggestions and dress-up games. Use for requests to make a personal closet app or recreate the Stella Closet workflow.
---

# Stella Closet

Resolve the skill directory from this file. Run the bundled Python 3 builder from any directory. It uses the standard library.

```sh
python3 "$SKILL_DIR/scripts/build.py" --out ./my-closet.html --title "My Closet" --lang en
```

Return the actual HTML file. Use zh for Chinese. The default is a working demo with sample sizes. Use a new filename to preserve an existing closet. Never rebuild a customized HTML in place from defaults.

For user-supplied assets or game changes, see [the pack and rendering guide](references/architecture.md). A single product shot supports a board. Use three distinct photos of the same outfit for front, side and back. Keep sample inventory separate from claims of ownership. Treat purchases as candidates until confirmed, exclude returns and check for duplicate colorways. Do not infer unseen details, exact fit or measurements.

For nontechnical users, show how to add a garment or attach views in the menu, then download the updated closet before reloading. Embedded photos travel with the HTML file. Keep personal copies out of public repositories.

Test opening the output offline, changing a top, saving, restoring and wearing a look, and locking a spin slot. Test real angle changes where supplied. Report fallback previews and any unverified claims.
