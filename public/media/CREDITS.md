# Media credits

All photos and footage are stock from Pexels (https://www.pexels.com), used under the
Pexels License (free for commercial use, no attribution required), except one
AI-generated shot in the hero film (see Video). They are placeholders: replace them with
KLC's own fleet and site photography when available.

## Logo

The site shows a simplified flat version of the KLC logo (letters, crane boom and hook),
drawn in code in the `Logo` component in `resources/js/components/site/primitives.tsx`; a
copy is in `resources/brand/klc-logo-simple.svg`. The favicon files in `public/` are the
letter K from it on the brand yellow.

The full illustrated logo supplied by the client on 2026-12-25 is kept in
`resources/brand/` (original, and with a transparent background), with web-size copies
in `brand/klc-logo-320.webp` and `brand/klc-logo-640.webp`. The site's yellow
(`--color-brand` in `resources/css/site.css`) is sampled from it.

## Video

The home page plays two films, both set in `resources/js/site/media.ts`: a 33-second
film that fills the top of the page behind the headline (`heroFilm`), and a longer edit
in the "On film" card further down, which opens to the full width of the screen as the
page is scrolled (`showreel`). The hero film is shown clear: it is only shaded under the
menu and behind the headline.

To use KLC's own footage, replace the files and keep their names:

- `video/hero-klc-1080.mp4`, `video/film-1080.mp4`: 1920x1080 MP4 (H.264), no sound
  needed, ideally under 20 MB (the hero film is 29 MB: it is 33 seconds long)
- `video/hero-klc-720.mp4`, `video/film-720.mp4`: the copies phones are given. The hero
  one is 720x900, cut taller and framed on the crane in each shot; the other is 1280x720
- `video/hero-klc-poster.webp`, `video/film-poster.webp`: a still from each film, shown
  while it loads

The files there now are placeholders.

`hero-klc-*` is the KLC crane film, in the hero since 2026-12-26: eleven hard-cut shots
at 30 fps and a white closing card with the KLC logo, 33 seconds in all. While the card
is up the headline steps aside (`card` in `media.ts`). The 4K original is
`storage/app/hero-film/work/film4k/klc-film-2160.mp4`, built by
`storage/app/hero-film/tools/film4k.py` (shot list in `shots4k.py`). The footage is stock
from Pexels, not KLC's fleet, and the KLC lettering on the cranes is added in the edit,
over the owners' names. Sources (Pexels IDs): 28750650, 28750654 and 28750736 (one site
in Istanbul: wide, from above, evening), 29740432 (road crane driving), 13702682 (crane
on a bridge deck), 15454882 (two cranes at a culvert).

`hero-day-*` is the daylight cut of the earlier hero loop, made on 2026-12-25 because the first
cut looked too dark on the page: the same four shots and sources as `hero-*` below, with
a light grade and no vignette, in the order 2, 4, 3, 1, so it opens on the blue-sky crane
shot and ends on the sunrise. It is built by `storage/app/hero-film/tools/build-day.sh`.
Neither it nor the darker `hero-*` files are played now; both are kept, and `media.ts`
says how to switch back.

`hero-*` is a four-shot loop at 24 fps, cut on 2026-12-25. The shots dissolve into each
other at 4, 8 and 12 seconds, and the last dissolves back into the first, so the loop
has no visible join. In order:

1. Sunrise aerial of cranes over a site. This shot is AI-generated, not real footage:
   made with the open LTX-2.5 model on its public Hugging Face Space
   (`Lightricks/LTX-2.5`), at 1280x704, then slowed and enlarged.
2. Pexels 27513367: mobile crane lifting a steel frame. Mirrored, so the boom comes in
   from the right.
3. Pexels 38214864: mobile crane under the Dubai flyovers. Cropped to leave out the
   site hoarding.
4. Pexels 32268485: drone over a steel-frame site with several cranes.

The three Pexels shots are slowed to 80% and share one colour grade.

`film-*` is the earlier seven-shot edit of these Pexels clips, in this order (IDs):
27513363 (mobile crane lift), 38214865 (Dubai construction site), 35650012 (excavator
loading), 6160043 (hook block), 26843658 (crane jib), 15897486 (Sheikh Zayed Road),
15546303 (UAE flag).

## Home page opening: the places behind the cranes

`hero-reel/back-1` to `back-4` (each at 2400 and 1280 wide) are the photographs behind
the four cranes at the top of the home page, toned to the site's slate. Stock, not KLC's
own: Pexels photos 6328735 (Dubai skyline at dawn), 29104554 (sunrise over the desert
near Dubai) and 31415635 (highway through the dunes), and a still from Pexels video
15897486 (Sheikh Zayed Road at dusk). How they are made:
`storage/app/hero-film/crane-hero/SOURCES.md`.

## Photos (Pexels photo IDs)

| File                        | ID             |
| --------------------------- | -------------- |
| fleet/mobile-cranes         | video 29740432 |
| fleet/rough-terrain-cranes  | 29492012       |
| fleet/crawler-cranes        | 29491535       |
| fleet/excavators            | 7910068        |
| fleet/bulldozers            | 15363869       |
| fleet/wheel-loaders-graders | 12835355       |
| fleet/backhoe-loaders       | 29503750       |
| fleet/road-rollers          | 1145465        |
| fleet/forklifts             | 29491402       |
| fleet/skid-steer-loaders    | 3964342        |
| fleet/telehandlers          | 16717787       |
| fleet/boom-trucks           | 29480553       |
| fleet/dump-trucks           | 35685477       |
| fleet/water-tankers         | 41364260       |
| fleet/boom-scissor-lifts    | 16105409       |
| fleet/low-bed-trailers      | 38095094       |
| img/refinery                | 10407691       |
| img/offshore                | 3192662        |
| img/factory-crane           | 10031804       |

Since 2026-12-27 the maker's name on the excavator, bulldozer, forklift, tipper, water
tanker and lift pictures is painted out and KLC lettering put in its place
(`storage/app/machines/tools/`, source photos in `storage/app/machines/src/`); the crane in
`fleet/mobile-cranes` is a frame of the KLC crane film, like `img/lease-crane`. None of
them are KLC's own machines. The machines in the home hero (`hero-reel/pair`, `lift`,
`earth`, `yard`, `tip`) are a maker's product pictures from sanyglobal.com with its names taken off; KLC has
no licence for them on file. See `storage/app/machines/README.md`. `hero-reel/back-5` is
the Dubai skyline of `img/dubai-skyline`.
The paved yard in front of it is Pexels photo 34110059, and `hero-reel/back-6` (the road behind
the crane) is Pexels photo 36339267.

Stills taken from Pexels videos: img/mobile-lift (27513363), img/dubai-site (38214865),
img/port (6618019), img/szr-dusk (15897486), img/dubai-skyline (35972202).

`img/klc-office*`, at the top of the contact page since 2026-12-26, is Pexels photo
31709069: an open-plan office with people working at a row of desks. It is not KLC's
office and the people are not KLC staff. `storage/app/contact-office/tools/office.py`
(source photo in `storage/app/contact-office/src/`) paints out two framed prints on the
back wall and another firm's name on a carrier bag, mounts the KLC logo on the back wall
as a sign, without its "Crane rental" line, and lightens and cools the picture. There are
four cuts: `klc-office` (wide, 1920 and 960) and `klc-office-tall` (upright, for phones
and tablets, 960 and 640), each also as `-rtl`, mirrored for the Arabic page with the logo
kept the right way round. To use a photograph of KLC's real office, save it over those
files; the page places the picture by figures the tool prints (where the sign and a gap
between two people fall), so check `.s-ch` in `resources/css/site-contact.css` afterwards.

`img/lease-crane*`, at the top of the leasing page since 2026-12-26, is one frame of the
KLC crane film (see Video): the road crane of Pexels 29740432, 11.1 seconds into the 4K
original, with the KLC lettering the film put on it. It is not one of KLC's own cranes.
`storage/app/leasing-hero/tools/hero.py` takes the colour out of everything but the crane
and cuts it three ways (the frame is kept in `storage/app/leasing-hero/src/`):
`lease-crane` and `lease-crane-rtl` (wide, 1920 and 960; the first for English, standing
against the right-hand edge of the page, the second for Arabic, against the left) and
`lease-crane-near` (the crane alone, 1280 and 640, for phones). To use a photograph of
one of KLC's cranes, save it over those files; the page places the wide cuts by where
the crane is in them (see `.s-lh-bg` in `resources/css/site-leasing.css`).

`cranes/*`, in the home page's "Mobile cranes" section, are nine cut-out cranes, one for
each size the section lists. None is a photograph of KLC's own crane: all are Sany's
product pictures with the maker's and model names painted out and KLC set in their place,
and are stand-ins until KLC has its own.

Three, there since 2026-12-26, are cut-outs the home page's opening uses (`hero-crane/`;
see `storage/app/hero-film/crane-hero/SOURCES.md`): `truck-50` (a 50 t truck crane),
`truck-100` (a 100 t truck crane) and `at-150` (a 150 t all-terrain crane).
`storage/app/cranes/tools/pictures.py` trims each and writes it at two widths.

Six were added on 2026-12-27 from the product pictures on sanyglobal.com (transparent
PNGs on `sanyglobal-img.sany.com.cn`; the exact files are listed in
`storage/app/cranes/tools/names/README.md`, with the tools that cleaned them):
`truck-75` (STC700T5, a 70 t crane, shown for 75 t), `at-200` (SAC2200T7-8, a 220 t
crane, shown for 200 t), `at-250` (SAC2500E, 250 t), `at-300` (SAC3000T8-8, 300 t),
`at-500` (SAC4500T7, a 450 t crane, shown for 500 t) and `at-1000` (SAC8000T7-8, an
800 t crane, shown for 1,000 t). Four of them, then, are of a crane a little off the size
they stand for. KLC has no licence for these pictures on file: ask Sany's dealer for
permission, or replace them with photographs of KLC's cranes, before the site goes live.
The cleaned cut-outs are kept at working size in `storage/app/cranes/cutouts/`. To change
a size's picture, add the cut-out to `PICTURES` in `resources/js/site/content/cranes.ts`
(the tools print the figures it needs) and name it as that size's `picture`.

`posts/*`, the pictures of the three sample posts on the news and blog page since
2026-12-26, are four more frames of the KLC crane film (see Video), with the KLC
lettering the film put on the cranes: `crane-at-the-towers` (1.5 seconds in),
`outriggers-from-above` (7.5), `crane-on-the-road` (10.5) and `lift-over-the-city`
(12.6). They are stock footage, not KLC's own cranes or sites.
`storage/app/blog/tools/pictures.py` makes them, each at 1920 and 960 wide. A post's
picture is stored as the path without the size (`/media/posts/crane-on-the-road`), and
both sizes must be on disk. The top of the news page shows the cover story's own picture,
so it has no banner of its own.

`img/pf-*`, on the portfolio page since 2026-12-26, are five more frames of the KLC crane
film (see Video), cut by `storage/app/portfolio/tools/pictures.py` (the frames it took
are kept in `storage/app/portfolio/src/`): `pf-top` (the crane set up beside a tower, from
above, at the top of the page), `pf-tower`, `pf-bridge`, `pf-culvert` and `pf-jib` (on four
of the jobs). The other four jobs use photos already listed here. None of them shows a KLC
job: the jobs on that page are sample content (see `resources/js/site/content/portfolio.ts`),
and each needs its own photograph when it is replaced with a real one.

Each fleet photo is on disk at three widths: `-1600` and `-800` for the cards and pages,
and `-160`, a small square cut from the `-800` file, for the moving row at the foot of
the home page hero. A new fleet photo needs all three.

`machines/*`, the four machines above the columns of the home page's "One yard. Every
machine." section since 2026-12-28 (`crane`, `excavator`, `forklift`, `tipper`), are cut-outs
already used elsewhere on the site: Sany's own product pictures, with KLC set in place of the
maker's name (sources in `storage/app/machines/README.md` and
`storage/app/cranes/tools/names/README.md`). The same licence note applies: stand-ins until
KLC has its own. `storage/app/machines/tools/lineup.py` makes them.

## Map

The UAE map in `resources/js/site/uae-map.ts` is simplified from geoBoundaries ARE-ADM1,
which is derived from OpenStreetMap. © OpenStreetMap contributors, ODbL 1.0.

## Home page opening (hero-reel/ and hero-crane/)

The four cranes the home page opens on are not Pexels stock. They are cut out of Sany's
own product photos and 4K walkaround clip (sanyglobal.com), the same files the fleet film
uses; Sany owns them. Maker and model names have been painted out and "KLC" set in their
place. They are stand-ins: replace them with KLC's own photography when available.
`hero-reel/` holds them packed for the dark opening now in use; `hero-crane/` holds them
for the earlier light one. Sources, steps and tools:
`storage/app/hero-film/crane-hero/SOURCES.md`.

The skyline behind them (`hero-reel/city-*.webp`) is `img/szr-dusk` again (Pexels video
15897486), cropped to its sky and towers and cut out, the towers left as slate-grey shapes.

## Top of the quote page (`img/quote-machines-*`)

The forklift, crane and excavator of `hero-reel/group-2200.webp`, trimmed to the machines, so
the note above on the home page opening covers them. They stand in front of
`hero-reel/back-5-*`.

## Companies on the portfolio page (`img/cl-*`)

Pexels photos, cropped and toned by `storage/app/portfolio/tools/clients.py`, which lists the
photo number for each. They show the kind of work each company does, not its own sites or
projects, and the page says so. No company logos are used.

## Loads on the hook

`lifts/*` are the five loads and the hook block (and, in `lifts/crane/`, the parts of the crane
in the lift estimator, made by `crane.py` and `pack_crane.py`) in the home page's "What our cranes lift"
section. They are not photographs: they are 3D models made for this site and rendered with
Blender (free), so there is no licence to keep. `storage/app/lifts/tools/loads.py` makes
the pictures and `pack.py` beside it packs them for the site; both say how to run them.
