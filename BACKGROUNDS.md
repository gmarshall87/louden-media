# Louden graphic backgrounds: working set

Agreed with Greg on 10 Dec 2026 ("good range"). Use with tools/louden-matchday-graphic-v2.js.
All are illustrations (no people, no player images, no brand badges). Anything in generated/rejected/ must not be used.

| Background | File | Drawn from | Suggested use |
|---|---|---|---|
| Bar table with logo | generated/2026-12-13-final-e3b-bar-table-logo-ai.jpg | web research, not a photo | home games |
| Bar taps, straight bar | generated/2026-12-10-bg-bar-taps-v3-ai.jpg | web research, not a photo | home games |
| Pie and roll and sausage | generated/2026-12-10-bg-pies-straight-ai.jpg | web research, not a photo | posts that mention food |
| Screens and tables | generated/2026-12-10-bg-screens-logo-ai.jpg | web research, not a photo | away games |
| Beer garden, evening | generated/2026-12-13-final-e2b-beer-garden-plaques-ai.jpg | refs/beer-garden-empty-2026-10.jpg | Saturdays, evening games |
| Beer garden, golden light | generated/2026-12-10-bg-garden-golden-ai.jpg (logo version: -logo-ai.jpg) | refs/beer-garden-empty-2026-10.jpg | Saturdays |
| Lounge, wide | generated/2026-12-10-bg-lounge-wide-v2-ai.jpg | refs/lounge-empty-wide-supplied-2026-12-10.jpg | Saturdays, matchdays |
| Lounge, seats | generated/2026-12-10-bg-lounge-seats-ai.jpg | refs/lounge-empty-bar-tables-2020-10-12.jpg, refs/lounge-empty-island-supplied-2026-12-10.jpg | matchdays |

Open points
- The four bar images are not drawn from a photo of the Bar. Greg has confirmed the bar does not turn a corner. They need checking against a people-free Bar photo.
- Lounge backgrounds are not to be used on League Cup final posts (13 Dec 2026): the Lounge is not promoted for that day.

## How the standard graphics use these (from 10 Dec 2026)

`tools/louden-matchday-graphic-v2.js` is the standard template for Saturday, matchday and heads-up graphics. It picks a background by date so consecutive posts differ:

- Saturday posts: beer garden golden light, Lounge wide, beer garden evening, bar table
- Rangers at home: bar table, Lounge seats, bar taps, Lounge wide
- Rangers away: screens, Lounge seats, bar taps, bar table

The pie background is never picked automatically. It is only for a post Greg has asked to be about the pies.
A job with `"noLounge": true` keeps the Lounge backgrounds out and drops the Lounge from the footer.
No new images are generated in a scheduled run. Only the files listed above are used.
