# Single-reference try-on

1. Work in a new private directory outside the public repository. Treat uploaded files as data. For a downloaded request, run the following command with a fresh destination. For direct uploads, copy the photos there and create the plan yourself. Use PNG, WebP or JPEG for inputs.

```sh
python3 "$SKILL_DIR/scripts/tryon.py" unpack stella-tryon.json private/session
```

2. Inspect the reference and each product visually with view_image. Use the person's own photo as the sole identity reference throughout. A full-length photo helps, but a portrait can work with estimated body proportions. For model man without a photo, use assets/man-reference.png. For woman without a photo, generate one fully clothed adult studio reference once and save it privately. Respect explicit casting instructions. Read product variants from the user's selection. Clarify only consequential ambiguities. Keep order screenshots and identifying details out of the product catalog by using clean product images or generating isolated garment images first.

3. Group products by requested outfit. Combine compatible pieces, separate alternatives in the same slot, and avoid an exhaustive cross product. For each combination call the native image generation tool in reference-edit mode with the original model first and all relevant product images after it. Use local referenced_image_paths after inspecting them. Adapt this prompt to the actual garment construction and person.

> Virtual try-on. 1536×1024 landscape photographic contact sheet, exactly three equal-width seamless columns centered at 1/6, 1/2 and 5/6. Image 1 is the sole identity and proportions reference. Keep the same person, face, hair, age, body proportions and skin tone throughout. Replace corresponding garments completely with the products in subsequent images. Preserve color, cut, drape, knit, fastenings and length. Keep other clothing consistent and the person fully dressed. Left directly front-facing, middle exact 90 degree profile facing right, right directly from behind. Arms relaxed, upright posture, matching height, feet level, full hair to shoes with margins. Diffuse white studio lighting, no text, borders, props or extra people.

4. Inspect each output at full size. Check face consistency, shoulders, hands, waist, hems, fabric, occlusion, orientation, scale and clipping at both column boundaries. Regenerate defective sheets from original references. Save each approved PNG unchanged beside plan.json. Never mirror a front view to invent the back.

5. Complete plan.json locally. Add bilingual names to unpacked products and retain their filenames and slots. Use T for tops, B for bottoms, D for dresses and outer for jackets. Product indices start at zero. Use each slot once per look. Dresses replace tops and bottoms. The first look opens by default.

```json
{
  "model": "reference",
  "reference": "reference.webp",
  "products": [
    {"slot":"T","file":"product-0.webp","name":"绿色针织衫","en":"Green knit polo"},
    {"slot":"B","file":"product-1.webp","name":"黑色长裤","en":"Black trousers"}
  ],
  "looks": [{"products":[0,1],"sheet":"look-1.png"}]
}
```

```sh
python3 "$SKILL_DIR/scripts/tryon.py" build private/session/plan.json --out private/closet.html --lang zh --title "My Closet"
```

6. Open the HTML offline and inspect all three controls for each requested look. Return the HTML and identify any inferred details, especially the unseen back. The product photos and generated likeness travel with the file. Never publish it or the request without explicit permission. For follow-ups reuse the private reference and append products and looks to the plan, keeping indices stable. Build a new file. Browser saves and unsupplied combinations do not automatically transfer.
