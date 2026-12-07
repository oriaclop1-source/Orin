# How the scan was done (to refresh it)

1. Collect URLs. Design galleries: minimal.gallery listing pages (`?ref=minimal.gallery` links). Trade sites: external links on "best home service website" roundups (Colorlib, WebFX, ServiceTitan, Hook Agency, ComradeWeb).
2. `node scripts/scan.js <ignored> out.jsonl` (reads urls.json; edit to point at a list). It uses Playwright Chromium, 6 parallel tabs, and loads each site at 1440×900 and 390×844. It measures the H1, the first long paragraph, the first filled button, the background, nav links, image count and page height, saves JPEG screenshots to shots/, and appends one JSON line per site.
3. `python3 scripts/stats.py` prints the quartiles (expects g.jsonl and t.jsonl).
4. Build contact sheets with PIL and look at them before designing.
