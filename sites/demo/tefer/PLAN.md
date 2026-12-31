# תפר (TEFER) - plan

**What:** fictional Israeli label. Three heavy-cotton pieces: sweatshirt, tee, sweatpants. Hebrew, RTL.
**Remember one thing:** you scroll, and the sweatshirt comes apart into its 8 real pattern pieces and is sewn back.
**Scene:** a cutting table in south Tel Aviv, a yellow measuring tape lying across navy cloth, chalk marks on it.

| Colour | Hex | Use |
|---|---|---|
| Tape yellow | `#f0b51e` | the wall behind the 3D, one shop backdrop |
| Navy cloth | `#16213f` | type, buttons, the garment |
| Tailor's chalk | `#e6e7e3` | shop surface, labels |

**Type:** Open Sans variable. Condensed 800 for display, normal width for text. (No Heebo, Karantina, Assistant, Noto.)

## The 3D (no stock model, no AI model)
- `src/sew.py`: 2D pattern pieces -> triangulated -> XPBD cloth simulation -> sewn on an invisible body. Every seam is a real seam.
- `src/exp.py`: 15 baked steps to one 2 MB file. The page interpolates them by scroll.
- `src/rnd.py`: product photos are Cycles path-traced renders of the same garments.
- Fabric: scanned knit "Jogging Melange", Poly Haven, CC0.

## Page
1. Opening: word behind the garment, garment casts its shadow on the word.
2. Unpicked: 8 pieces, chalk names.
3. Sewn: stitches run with the scroll, live count.
4. Close-up: collar.
5. Cloth and thread picker, drag to spin.
6. Shop: 8 items, filter, drawer with live 3D, bag.
7. Pattern sheet with size switch (real outlines).
8. Fabric close-up photo.
9. Shipping, returns, care.

## Checklist
No fake reviews, countdowns, purple, pills, emoji, gradient text. Prices and terms marked as examples. Favicon, accessibility panel and statement, terms, privacy, noindex.
