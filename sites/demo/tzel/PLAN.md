# צֵל (TZEL) — plan (written before code, per Ori 31.12: no vibe code)

## Brief
- **What:** fictional Tel Aviv streetwear label. Heavy summer tees, light layers, and one pair of sunglasses.
- **For whom:** 18–30, city people who live outside in August. They should feel the brand is plain, sure and expensive-looking.
- **Remember one thing:** "the sunglasses, in real 3D, in the colors you pick."
- **Assets:**
  - real Pexels photos already in the repo (sheket/, hamsin/, kav/);
  - one real 3D model, SunglassesKhronos (Eric Chadwick / DGG, CC BY 4.0), with the Khronos/3D Commerce logo texture deleted from the GLB.
- **No AI images.**

## Scene sentence → palette
"A concrete wall in Florentin at 4 pm in August: hard sun, a black shadow cut diagonally across it, a faded orange awning above."

| Role | Name | Hex |
|---|---|---|
| Surface | concrete | `#d6d3cd` |
| Type / shadow | ink | `#111111` |
| The one accent: buttons, live states, small marks | awning | `#d4521f` |

- Lighter surface: `#ebe9e5`. Line: `rgba(17,17,17,.14)`.
- No purple, no neon, no gradient text.

## Type
- Google Sans 700 display (Ori 31.12: fonts like Apple/Google; Heebo banned), tight (-0.05em), huge. Google Sans 400/500 body. No serif, no mono labels, no eyebrows.

## Ori's 11 steps → where
1. **3-color palette:** concrete, ink, awning.
2. **Huge display font:** "צל." hero word and giant scene words.
3. **Full-bleed opening:** set2 portrait bleeds off the left edge, full height.
4. **3D model instead of an image:** sunglasses GLB in the sticky story.
5. **Studio lighting:** hard warm key (sun) plus a soft fill, shadow catcher, RoomEnvironment for chrome and lens reflections.
6. **Smooth scroll:** Lenis.
7. **Sticky section:** 5-scene 3D story (sticky text, fixed canvas).
8. **Exploded view on scroll:** lenses forward, temples out, nose pads down, with tags.
9. **Parallax:** lookbook photos `[data-px]`.
10. **Bento grid with real numbers:** 150 mm wide, 58 mm tall, 157 mm temple. These are measured from the model bbox. Also UV index 10+ in a Tel Aviv summer noon (IMS scale, "very high/extreme").
11. **Magnetic buy button:** `.mag`, mouse only, at most 8px.

## Sections (taste skill: 8+ distinct)
1. **Opening:** portrait bleed left, text right on the photo's own gray. "צל." plus one line plus 2 buttons.
2. **3D story:** 5 scenes.
   - s0 front, "15 ס״מ של צל.";
   - s1 macro lens, iridescent coating;
   - s2 exploded, 4 tags;
   - s3 colors: frame × lens live picker;
   - s4 drag to spin.
3. **"על הפנים" lookbook:** real street photos with sunglasses (gaze → detail). Parallax.
4. **The shop:** 6 products. Real photos, illustrative prices, size picker, bag drawer.
5. **Macro fabric:** one tactile photo plus a fabric fact line (illustrative spec).
6. **Bento numbers.**
7. **How ordering works:** 3 steps.
8. **The next drop:** email signup (toast, no backend). No countdown.
9. **FAQ:** shipping and returns, marked illustrative.
10. **Footer:** credits plus legal.

## Checklist (Ori)
- [ ] No cursor animations (magnetic CTA only).
- [ ] No exaggerated scroll animation.
- [ ] No purple: skip the set1 photo.
- [ ] No fake reviews. Prices marked "להמחשה".
- [ ] Buttons radius 2px.
- [ ] No emoji, no gradient text, no AI images, no "made with AI".
- [ ] Favicon, a11y button plus statement, terms, privacy.
- [ ] noindex plus demo banner plus "התמונות להמחשה".
- [ ] Desktop 1440 plus mobile 390 screenshots, x-overflow 0, no console errors.
