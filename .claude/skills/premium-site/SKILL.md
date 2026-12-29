---
name: premium-site
description: The "$10K website" method Ori asked for on 28 Dec 2026, built from 6 YouTube guides (Metics Media x2, Christian Peverelli, Darrel Wilson, Create a Pro Website, Mikey No Code) and the frontend-design + ui-ux-pro-max skills. Use for EVERY new site, demo, landing page or redesign — business demos for outreach included — so the result sells for more money and doesn't look basic/AI-made.
---

# Premium site method ($10K level)

> **Ori, 29.12.2026 — OVERRIDES everything below:** "מה שעשית לשוני אל תעשה יותר בחיים". Never again build the Shoni v7 style (360° panorama WebGL road camera, invented experimental looks). Build ONLY from sketches we already made and Ori approved (ORBIT, KESTREL, MERIDIAN, PRIME, OFFDAY, LUMA) and from references Ori sends (Maison Sorel, his TikTok screenshots in design-refs/). Realism = real photos/video of the client or real product footage, never invented effects.

Ori, 28.12.2026: "כרגע הרמה שאתה עושה נמוכה וצריך לשפר כדי שאוכל למכור ביותר כסף".
He rejected the cream/mono/pill "studio" template as "בייסיק". This is the method from now on.
Always also load the `frontend-design` skill, and use `ui-ux-pro-max` for the design system.
Also installed (Ori, 28.12.2026): `impeccable` (design/critique/polish; run `.claude/skills/impeccable/scripts/impeccable detect --json <file>` before publishing) and Emil Kowalski's skills (`emil-design-eng` for motion and details, `improve-animations`, `choreograph`, `apple-design`, `fix-layout-shift`). Also `design-taste-frontend` (Taste Skill: art direction + local checks; its photo library images are not in the repo, only photos.json), `taste-copywriting`, and `shader-art-coding` (WebGL2/GLSL shaders for hero backgrounds and effects).
Ori wants REALISTIC sites: real video/photos lead (full-screen video hero, scroll-scrubbed footage). Graphic/typographic-only designs read as low level to him.

## Ori's build recipe (29.12.2026, from the loop_agent reel): run these in order on EVERY site
Each step is one pass over the site. Do not skip any:
1. **Color palette:** three colors, used together across the whole site.
2. **Display font:** a huge headline font (Heebo 900 by default for Hebrew).
3. **Full bleed:** the opening fills the screen edge to edge.
4. **3D model:** replace the hero image with a realistic 3D model (GLB or scan; see `3d-product-site`). If no realistic model fits, use a real product photo or video.
5. **Studio lighting:** light the product like a studio shot, with key light, rim light and soft reflections.
6. **Smooth scroll:** across the whole site (Lenis).
7. **Sticky section:** pin the product while the text scrolls past it.
8. **Exploded view:** the product comes apart into its parts as you scroll.
9. **Parallax:** layers move at different speeds.
10. **Bento grid:** key facts in one bento view, with real numbers only.
11. **Magnetic button:** the buy/CTA button pulls gently toward the cursor.
    - Subtle (max ~8px).
    - Desktop and mouse only; no effect on touch.
    - The one cursor effect allowed: Ori asked for it explicitly, overriding the "no cursor animations" rule for this one button.

Reference build: `sites/demo/strata/` (3D, studio light, sticky, exploded, smooth scroll).

## 0. The 8 quality factors (what clients pay for)
- **Taste:** point of view, typography, color, hierarchy, imagery.
- **Substance:** copy.
- **Felt quality:** motion, mobile, invisible finish.

A client pays for conversions, not for animation. The order of work is:
1. messaging;
2. scroll style;
3. palette;
4. copy;
5. assets;
6. spine.

## 1. Brief (before any code)
- **Answer 4 questions** (ask Ori only what you can't infer from the business):
  1. What the business does, in one line.
  2. Who it's for, and what they should feel.
  3. The one thing a visitor must remember.
  4. Do we have real photos/video, or generated/stock?
- **Run the design-system search:**
  `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<trade> <mood>" --design-system -p "<Name>"`.
  Use it as input, not as law.
- **Find 3–5 references** in the niche (Awwwards / Dribbble / Pinterest / real top sites).
  - Capture them with `node tools/site_dna.js <url> <dir>`.
  - Map one reference per section (hero, below-hero, proof, footer).
- **Palette from a scene, not from adjectives:** write one sentence about who uses this and where, in what light. Take the 4–6 named hex colors from that light.
- **Write a token plan:** colors, 1–2 typefaces with roles, layout in ASCII, and principles.
  - Then review the plan: if it looks like what you'd make for any similar business, change it, and say what changed.

## 2. AI tells: NEVER default to these
These make a site read as AI-made and "basic". They were all in our old studio template.
- **Default palettes:**
  - cream #F4F1EA + serif + terracotta;
  - near-black + one acid/neon accent.
- **The SaaS card kit:** identical rounded cards, the same soft shadow everywhere, gradient washes.
- **Template chrome:**
  - ALL-CAPS mono eyebrow labels above every heading;
  - "A · B · C" meta strings;
  - "01 / 02 / 03" numbering on things that aren't a sequence;
  - "→" appended to every button.
- **Motion and typography tells:**
  - fade-up on every section;
  - hover-lift on every card;
  - accenting a single word in the headline in italic or color.
- **Fonts:** Inter, Roboto or Arial, and the same font pair on every site.
- **Emoji as icons:** use inline SVG instead.

Ori's own refs (`design-refs/`) are still valid inspiration: the floating pill header, the rounded hero card, the pill fact bar, bento. Use them where they fit the brief, not as a fixed skin on every site.

## 3. Scroll style: pick ONE signature moment
Pick one, defend it in one line, and keep everything else quiet. Never stack effects.
Menu (vary between sites):
- **Looping video hero:** an AI-generated clip in the client's look.
  - Pipeline: image → Veo / Kling → upscale.
  - Or a Pexels video.
- **Scroll-scrubbed image sequence:** the client's MP4 becomes frames (`sites/demo/adder/make_frames.sh`).
- **Flashlight cursor hero:** a dark section, with a bright photo revealed through a 100–150px soft circular mask that follows the cursor or finger.
- **Sticky storytelling chapters:**
  - pinned visual on one side;
  - text chapters scroll past;
  - the visual changes per chapter.
- **Horizontal scroll gallery** pinned to vertical scroll.
- **Before/after slider, or a live configurator** that fits the trade (e.g. lesson-ticket builder, quote builder).
- **Exploded view / 3D:** only when Ori asks for 3D. See the `3d-product-site` skill.
- **Components:** 21st.dev has free, ready components (smooth-scroll hero, text effects, marquees). Port them to vanilla JS when the site is static.

## 4. Copy
- **Use the buyer's real words:** reviews (B144, Google), forums, Reddit. Quote real reviews with name and date; never invent any.
- **Keep it restrained:** short headlines, specific claims, no stacked adjectives, no over-explaining. Restraint is the premium signal.
- **Ori's rules:**
  - Hebrew sites in Hebrew;
  - no gradient text;
  - nothing generic;
  - one line where possible.

## 5. Assets
- **Budget:** about 5 hero-grade assets (e.g. 2 videos + 3 images), all in the same light and palette.
- **Real photos of the client beat stock.** Ask for them in the follow-up message.
- **Image prompts:** when generating, have Claude write the prompt to match the palette and light.

## 6. Build, then critique
- **Commit before every big rebuild:** the same prompt can produce a different site.
- **Do a dedicated mobile pass**, not just "responsive":
  - collapsed nav;
  - a thumb-reachable CTA bar;
  - tighter type;
  - test at 390px.
- **Run the critique loop with Playwright screenshots** (desktop 1440 and mobile 390). Grade each of these and fix in one batch:
  - typography (AI fonts?);
  - color;
  - hierarchy;
  - animation (purposeful?);
  - mobile (actually designed for phones?);
  - copy.
- **Section-by-section pass:** a flat section gets one restrained interaction (cursor or motion), never more.
- **Spine check:**
  - every link and button works;
  - WhatsApp opens with a prefilled text;
  - no x-overflow;
  - no console errors;
  - reduced-motion is respected;
  - keyboard focus is visible.


## Ori, 28.12.2026 (later): Apple-level look
- Study apple.com product pages (iPhone, AirPods Pro, Vision Pro): white / #f5f5f7 alternating sections, huge tight-tracked bold sans headline + grey lede, bento tiles in tinted colors, video frame that scales up on scroll, sticky sub-nav with blur.
- At least 3 brand colors, woven into a story, not scattered (Shoni: traffic light red→amber→green = stress→confidence; the 3D car's paint, road dashes, cards, ticket groups and phone number all follow it).
- Real 3D (three.js GLB) at a "12K" level when it fits. Shoni: car.glb from kestrel, camera flies around it per chapter, wheels roll with scroll.
- Fonts: Ori called Karantina/Assistant "מזעזעים" and Noto was still not it. DEFAULT for Hebrew sites: Heebo 900 for display (letter-spacing -.04em, line-height .88, like SF Pro Heavy in the Apple Watch refs), Heebo 400–700 body. Rubik 900 if a wide geometric look (WEBLOVE-style) fits better. Change the font everywhere in one pass, legal pages included.

## Ori, 28.12.2026 (latest, overrides the Apple tiles idea)
- "Color" = cinematic full-bleed REAL imagery (golden hour, blue hour, warm interiors) with giant bold type per scroll beat, like the TikTok refs (ARDMERE, AURUM, HEFT, ICG gallery). Not colored UI tiles. The palette is sampled from the photos (Shoni: navy / gold / sand).
- 3D must be REALISTIC: real scans or real photos only (Poly Haven CC0 models and 360° HDRI photos, api.polyhaven.com), never a toy or AI-looking model. Reference: `sites/demo/shoni/pano.js`, 3 real 360° road photos cropped to a 180°x90° band, raw WebGL camera that pans, dollies and crossfades with scroll, plus a per-scene color grade.

## Ori's do/don't checklist (28.12.2026, mandatory on every site)
- NEVER: cursor animations; exaggerated scroll animations; purple; fake data; fake countdowns; rounded/pill buttons (use 6px corners); any "made with AI" mention; generic headline; AI-looking images; fictitious reviews; emoji icons; AI-sounding copy.
- ALWAYS: own favicon (SVG); own domain for real clients (tell Ori); accessibility button + functions (text size, contrast, link highlight, stop animations, readable font, reset) and an accessibility statement page (IS 5568 / WCAG AA); terms page (תקנון); privacy policy. Reference implementation: `sites/demo/shoni/` (index.html widget, terms.html, privacy.html, accessibility.html, favicon.svg).
- Extra skills installed for this: gsap-*, accessibility, web-quality-audit, core-web-vitals, performance, best-practices, seo, seo-audit, local-seo-manager, schema, ai-seo, cro, copywriting, copy-editing, site-architecture, web-design-guidelines, writing-guidelines, webapp-testing, theme-factory, canvas-design, web-artifacts-builder. Run web-quality-audit + accessibility before publishing.

## 7. Selling (for Ori)
- **Price against value:** what one new customer is worth to the business, not hours.
- **Target:** businesses with strong ratings but a modest web presence, which are the leads we already find.
- **Price structure:** start with one clear price, and add tiers later. A monthly retainer (updates, hosting, brand file) gives recurring income.
- **Never commit to a price for Ori.** Price questions go to him.

## Outreach demos still need
- noindex;
- the banner "הצעה לעיצוב מחדש · זה עדיין לא האתר הרשמי";
- "התמונות להמחשה";
- real facts only.

## Ori, 29.12.2026: approved store references
"תעשה אתרים כאלו גם": Maison Sorel (https://maison-sorel-luxury.netlify.app/, notes in `design-refs/maison-sorel/`) and our OFFDAY demo (`sites/demo/offday/`). Use them as the bar for store and fashion sites (see the `clothing-store` skill).

## Mechanics library (sites/lab/, from 29.12.2026)
Ori chose to build our own WEBLOVE-style "mechanics" instead of paying for the course. Index: `sites/lab/index.html`. Each mechanic is a standalone page to copy into a site:
- `m1-keysphere`: procedural three.js ring of keycaps around a chrome star, instanced chains, giant word, drag + tap-to-repaint.
- `m2-cans`: procedural lathe cans (canvas label = fictional brand) on a scroll-driven carousel, glow + giant word per product, floor reflection.
- `m3-tunnel`: CSS-3D fly-through: photos hang in space, scroll moves the camera forward, big line at the end.
Rule: copy the mechanic exactly from Ori's reference, then fit it to the client. Free stack only (three.js, GSAP, Poly Haven, Pexels, client photos).
