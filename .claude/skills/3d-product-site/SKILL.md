---
name: 3d-product-site
description: Build a next-level English product site with a REAL 3D model (GLB) driven by scroll — giant word behind the object, scroll-scrubbed turns, hotspots, exploded view, live colorways. Use whenever Ori asks for a site/store/demo for a product (shoe, watch, headphones, bag, bottle…), "תלת מימד", "כמו ORBIT", "רמה אחרת", or any new site where 3D fits. Ori said (18 Dec 2026): "האתר מדהים תשתמש בכל הדברים האלה תמיד" and wants several 3D options for variety.
---

# 3D product site (ORBIT / MERIDIAN method)

Live references (both approved by Ori):
- `sites/demo/orbit/`: sneaker. Scroll turntable, hotspot lines, colorways.
- `sites/demo/kestrel/`: car. The camera orbits a fixed car on a glowing podium, wheels spin with scroll speed, scissor doors open, night mode with lights, paint + wheel configurator.
- `sites/demo/meridian/`: watch. Macro dolly into the dial, exploded view, hands showing live time, set-to-city.

Start a new one by copying the closest folder. Then change: the model, the products, the copy, the keyframes `KD` (desktop) and `KM` (mobile), and the glow colors.

## Always (Ori's rules)
- **Language and copy:** English, short copy, no gradient text, no generic slogans.
- **Look:**
  - dark stage with a warm or colored glow;
  - giant Anton word behind the 3D object, changing per scene;
  - floating pill nav;
  - mono "+" labels;
  - dark pill bar with colored checks;
  - Instrument Serif italic accent word;
  - glass call-out cards.
- **Light section:** cream dot-grid with tilt product cards, count-up stats, sample reviews marked "Sample", FAQ, giant footer word.
- **Demo honesty:**
  - "Concept demo" banner and noindex;
  - "Photos for illustration";
  - prices and reviews are examples.
- **Model license:** credit it in the footer, CC BY / CC0 only.
- **Logos:** no third-party logos on models. Paint them out of the textures, including the metal-rough/AO map, with a python GLB rewrite. See the MERIDIAN history in git.

## The 3D menu: mix 3–4 per site and vary between sites
| # | Option | Used in |
|---|---|---|
| A | Scroll turntable: keyframes [rotX, rotY, rotZ, x, y, scale] per 100vh scene, lerped | ORBIT, MERIDIAN |
| B | Hotspot dots plus dashed SVG line to the call-out card (raycast or projected points) | ORBIT, MERIDIAN |
| C | Live colorways via `KHR_materials_variants` (swatches swap materials; glow follows) | both |
| D | Exploded view: parts slide apart along an axis with floating pill tags | MERIDIAN |
| E | Macro dolly: camera pushes in close to a detail | MERIDIAN |
| F | Functional 3D: the product *works* (live clock hands, city buttons) | MERIDIAN |
| G | Drag-to-spin with inertia in the hero and colors scenes | both |
| I | Camera fly-around (camera moves, object stays) + `setViewOffset` to shift it on screen | KESTREL |
| J | Moving parts on scroll: doors open, wheels spin with scroll speed | KESTREL |
| K | Night mode / lights toggle (emissive boost + dark overlay) | KESTREL |
| L | Real product photos as 3D cards that change formation per scene: floating explosion, rotating ring, 3+1 row with a gift badge, stack. Click a card to open the product | PRIME (sites/demo/prime, Hebrew RTL, real catalog + WhatsApp) |
| H | Ideas not built yet: particle swarm that forms the product; product on a rotating podium with reflections; 3D product ring/carousel (store-kit `fx3d.js`); cloth shader hero (store-kit) | — |

## Real brands
For a real branded product (for example a Porsche photo), do not use the brand name, logo or model name. Build a fictional name in the same look (color, wheels, details), and say so to Ori in one line.

## Models
- **Sources:** Khronos glTF-Sample-Assets via raw.githubusercontent.com, which works from here. Check the README "Legal" section.
- **Optimize:** `npx @gltf-transform/cli@4` prune, then resize 1024, webp, meshopt. Use `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)`. Target ~1–1.5 MB.
- **Orientation check:** render front/side/top with a temp `_t.html` and Playwright (swiftshader), then delete it.
- **Real client:** ask for their own product model, or a photo-based 3D scan.

## Test
- Playwright with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- Wait ~14 s for the GLB.
- Take a screenshot of every scene on desktop 1440 and mobile 390. Check there is no x-overflow and no console errors.
