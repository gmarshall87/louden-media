# Louden graphic backgrounds: working set

Use with tools/louden-matchday-graphic-v2.js. All are illustrations (no people, no player images, no brand badges, nothing on the screens).
Anything in generated/rejected/ must not be used.

The Lounge and beer garden set was agreed with Greg on 10 Dec 2026 ("good range").
The Bar and frontage set was redrawn on 11 Dec 2026 from Bar and frontage photos Greg supplied on 10 Dec, and is awaiting his sign-off.

| Key in the script | Background | File | Drawn from | Used for |
|---|---|---|---|---|
| bar-long | Bar, long view | generated/2026-12-11-bg-bar-long-ai.jpg (cropped from generated/2026-12-11-bg-bar-long-angle-ai.jpg to drop an invented floor shape) | refs/bar-empty-long-supplied-2026-12-10.jpg, refs/bar-empty-tables-supplied-2026-12-10.jpg | home and away games |
| bar-tables | Bar, tables and chairs | generated/2026-12-11-bg-bar-tables-ai.jpg | same two Bar photos | away games, Saturdays |
| bar-pint | Bar top with a pint | generated/2026-12-11-bg-bar-pint-v2-ai.jpg | the pies drawing, which came from the same two Bar photos | home and away games |
| pies | Bar top with pie and roll and sausage | generated/2026-12-11-bg-bar-pies-ai.jpg | same two Bar photos | only when Greg asks for a post about the pies |
| front | Frontage, striped wall and logo | generated/2026-12-11-bg-front-angle-logo-v2-ai.jpg (real logo placed on generated/2026-12-11-bg-front-angle-disc-ai.jpg) | refs/front-owner-google-listing-2026-04.jpg, the pub's own photo on its Google listing (Apr 2026), which Greg linked on 10 Dec | Saturdays, home games |
| front-flat | Frontage, square-on view | generated/2026-12-11-bg-front-logo-v2-ai.jpg (real logo placed on generated/2026-12-11-bg-front-ai.jpg) | refs/front-entrance-supplied-2026-12-10.jpg, refs/front-side-supplied-2026-12-10.jpg | Saturdays |
| garden-evening | Beer garden, evening | generated/2026-12-13-final-e2b-beer-garden-plaques-ai.jpg | refs/beer-garden-empty-2026-10.jpg | Saturdays |
| garden-golden | Beer garden, golden light | generated/2026-12-10-bg-garden-golden-ai.jpg | refs/beer-garden-empty-2026-10.jpg | Saturdays |
| lounge-wide | Lounge, wide | generated/2026-12-10-bg-lounge-wide-v2-ai.jpg | refs/lounge-empty-wide-supplied-2026-12-10.jpg | Saturdays, home games |
| lounge-seats | Lounge, seats | generated/2026-12-10-bg-lounge-seats-ai.jpg | refs/lounge-empty-bar-tables-2020-10-12.jpg, refs/lounge-empty-island-supplied-2026-12-10.jpg | home and away games |

## Checked against the Bar photos (11 Dec 2026)

What the real Bar has, and the new illustrations keep: one long straight bar; a bar front of white panels crossed by blue X beams; a dark bar top; a blue back bar with a strip of blue light; a row of screens above the bar; red ceiling panels with white coving between blue beams; recessed downlights only; a blue floor with red and cream bands along the bar; white tables with red and gold chairs.

Left out on purpose: the lettering between the screens and the song line above the back bar (AI lettering garbles), the framed pictures and the portrait panel at the end of the bar (no people or player images), and anything on the screens.

## Bar must read as one straight run

Greg, 10 Dec 2026: the bar does not turn a corner, and it must look straight and parallel for its full length. Drafts where it bent, kinked or turned a corner are in generated/rejected/. Check every new Bar image for this before use.

## Superseded on 11 Dec 2026: do not use for new graphics

These four were drawn before there was a Bar photo and do not match the room (red bar top, no X panels on the bar front, a round logo table that is not confirmed, and in one a hanging globe light):

- generated/2026-12-13-final-e3b-bar-table-logo-ai.jpg
- generated/2026-12-10-bg-bar-taps-v3-ai.jpg
- generated/2026-12-10-bg-pies-straight-ai.jpg
- generated/2026-12-10-bg-screens-logo-ai.jpg

The files stay in place because cup final tiles already posted or scheduled were built on the first one.

## Reference photos

The Bar and frontage photos came from Greg, who found them online. Before use the TV screens were blanked, and a person and a portrait panel were cropped out. A Bar photo with customers in it was not stored or used. This repo is public, so if any of these is not the pub's own photo it should be removed from refs/.

## How the standard graphics use these

`tools/louden-matchday-graphic-v2.js` picks a background by date so consecutive posts differ:

- Saturday posts: frontage (angled), beer garden golden light, Lounge wide, frontage (square-on), Bar tables, beer garden evening
- Rangers at home: Bar long view, Lounge seats, frontage, Bar pint, Lounge wide
- Rangers away: Bar long view, Lounge seats, Bar tables, Bar pint

The pie background is never picked automatically.
A job with `"noLounge": true` keeps the Lounge backgrounds out and drops the Lounge from the footer.
No new images are generated in a scheduled run. Only the files in the table are used.
Lounge backgrounds are not to be used on League Cup final posts (13 Dec 2026).

Frontage notes: there are two frontage views, angled (from the pub's own listing photo) and square-on. Both carry the same logo treatment, made by tools/front-logo-place.py. The earlier pale-disc versions (generated/2026-12-11-bg-front-logo-ai.jpg and generated/2026-12-11-bg-front-angle-logo-ai.jpg) are superseded. The fascia lettering is left out (AI lettering garbles); the emblem on the wall is the pub's standard logo on a royal blue roundel with a white rim and white outline, set in the wall's perspective, with the tagline reversed to white so it reads on blue (v2, after Greg asked for a better logo on 10 Dec). The real wall has a slightly different painted version. A draft with an AI-drawn emblem is in generated/rejected/.

Seen on the pub's Google listing (10 Dec 2026), for future backgrounds: the beer garden has round blue tables printed with the Louden logo, patio heaters and umbrellas.

## Google Drive copy

The ten working backgrounds are mirrored in Greg's Google Drive: Louden Content Library > Graphic backgrounds (illustrations), folder id 1w0Y7X_Qw59tHRiXvpAhL1GVKG9ZCwzXs, copied 10 Dec 2026 under plain names (01 Bar - long view.jpg to 10 Frontage - square-on view.jpg) with a READ ME. When a background in the table changes, upload the new version to that folder under the same name and remove the old one.
