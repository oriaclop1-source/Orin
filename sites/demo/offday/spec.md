# OFFDAY — a store that changes every day (no 3D)

Ori, 19 Dec 2026: "more unique, more innovative, more modern, a site people want to come back to again and again".

Idea: the store itself is the reason to return.

Return loops (all stored in localStorage):
- one piece per day, with a countdown to midnight and a blurred "tomorrow" card;
- streak with rewards:
  - day 2: early look at tomorrow;
  - day 3: the vault;
  - day 5: free shipping for the week;
  - day 7: a tote;
- daily scratch card perk;
- daily A/B question that remembers yesterday's pick;
- taste deck: swipes build a personal profile, and "Your shop" is sorted by match %;
- outfit mirror with a saved closet;
- calendar of days: missed / today / locked;
- "since your last visit" note;
- day/night look that follows the clock, plus a daily accent colour.

The visuals come only from design-refs:
- pill header;
- rounded hero card with a white pill bar;
- dark mono fact pill with coloured checks;
- cream dot grid;
- bento tiles.

Demo: the footer button "jump to tomorrow" simulates the next day.

## Update 19 Dec 2026 (Ori's feedback)
Ori: "hiding products is annoying, it doesn't make people come back. Just give a discount code to anyone who comes back tomorrow. Make it clean."

Removed:
- the blurred "tomorrow" card;
- the locked vault;
- the missed / gone / locked days in the calendar.

Now:
- hero ticket "Come back tomorrow → 10% off", with a calendar reminder (.ics);
- a returning visitor gets the code BACK10, or BACK15 from a 3-day streak. It shows in the ticket and is applied in the bag automatically;
- "This week" shows 7 daily picks, all visible and buyable.
