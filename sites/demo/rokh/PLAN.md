# ROKH (רוֹך): plan before code

## Brief
- **What:** a fictional Tel Aviv furniture brand that sells one velvet sofa in five colors. It is a concept demo.
- **Who it's for:** young couples furnishing their first apartment. They should feel calm and that it's worth it.
- **Remember:** one sofa, five colors, and you can see it from every side before you buy.
- **Assets:**
  - real 3D model: GlamVelvetSofa (Wayfair, Eric Chadwick, CC BY 4.0) with 5 fabric variants;
  - 3 photos from Higgsfield, all in the same morning light, marked "התמונות להמחשה".

## Scene sentence
A white Tel Aviv living room at 9am. Soft sun through linen falls on velvet.
The colors come from that light:

| Token | Hex | Use |
|---|---|---|
| bone | `#efebe4` | background |
| ink | `#1b1a1c` | text |
| oak | `#b98a57` | accent: buttons, labels |

The swatch colors come from the model itself and are not part of the palette.

## Type
- Heebo 900 for the display text. The giant word "רוֹך" sits behind the sofa.
- Heebo 400/500 for body text.
- No serif, no mono labels.

## The 11 steps, mapped
1. **3 colors:** bone, ink, oak.
2. **Display font:** Heebo 900, 24vw word.
3. **Full bleed:** WebGL canvas over the whole viewport, light studio floor.
4. **3D:** GLB sofa (460 KB).
5. **Studio light:** RoomEnvironment, warm key spotlight with a soft shadow on a ShadowMaterial floor, cool rim.
6. **Smooth scroll:** Lenis.
7. **Sticky:** fixed canvas, plus sticky text in each scene.
8. **Exploded:** the fabric body lifts, the legs and feet drop, with tags.
9. **Parallax:** the giant word and the room photos.
10. **Bento:** real model dimensions (219 × 102 × 79 cm, measured from the GLB bbox), 5 colors, 3 parts, a photo tile.
11. **Magnetic:** the buy CTA. Mouse only, max 8px. Square buttons, radius 2px.

## Scenes
| # | Word | Camera | Text |
|---|---|---|---|
| s0 | רוֹך | 3/4 front | "ספה אחת. חמישה צבעים." |
| s1 | קטיפה | macro on the seat; the sheen shifts with the angle | |
| s2 | 3 | exploded view, tags: גוף, רגליים, רגליות | |
| s3 | צבע | front; sticky swatches switch the KHR variant live | |
| s4 | שלך | slow orbit, drag to spin | |

After the scenes: photos (parallax), bento, 3 steps, CTA, footer.

## Checklist (Ori)
- **Never:**
  - purple (the "Pale Pink" variant is pink, which is OK);
  - pill buttons;
  - fake reviews or numbers;
  - emoji;
  - cursor effects beyond the magnetic CTA;
  - "made with AI".
- **Always:**
  - favicon;
  - accessibility button and statement;
  - terms and privacy;
  - noindex;
  - demo banner;
  - "התמונות להמחשה";
  - model credit.

## Critique
Screenshot desktop 1440 and mobile 390 for every scene. Check for no x-overflow and no console errors.
