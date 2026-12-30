---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

## Scope

Whole app (all screens of the Kleiderschrank PWA), mode: Operate. Audience: Mia alone, morning at the open wardrobe, one hand on the iPhone. Task: see what to wear today, find a piece fast, add a piece in seconds, never lose work. Constraints: German UI, offline PWA, no external font hosts at runtime (self-hosted), WCAG AA, ≥44pt targets, backup format v1 unchanged.

Critique 2026-10-10 (22/40) priorities folded into this build: filters collapsed behind one tag with visible active tags; install/backup notices quiet and short; tab bar hidden in forms + required category marked + reason under disabled save; bottom action bar in thumb reach and FAB on Outfits; guarded import sheet showing backup vs current counts. New feature: personal greeting with rotating outfit/wardrobe lines and a name set in Einstellungen.

## Direction contract

THESIS: Mia's wardrobe is sewn like the label inside her clothes: a woven name band greets her by name each morning and care symbols carry the seasons. It refuses the iOS-settings grey grid with pill chips and emoji tabs.

OWN-WORLD: Made for Mia: a care label made young, not heritage workwear. Woven satin band in the color of the chosen season (pale sage #e4eedb, apricot #fde3d0, ochre #f6e3c8, ice blue #e3e9f9; deep tints in dark) with navy ink and an inset dashed stitch in the stronger season thread; navy (#1f2a44) is the ink, not the fabric; cool porcelain ground (#f5f6f8, never cream); blush kraft swing tags (#d6ad94) with a punched hole mark filters and active state; thread red (#b8322a) owns the one primary action and the active tab; Jost in sentence case, letterspaced caps only for tabs and care-symbol names; a friend's voice in all copy; season pictograms drawn as care-label symbols in one 1.5px stroke; photos frameless at 3:4.

STORY: Mia opens the app at the wardrobe, is greeted by her name with a changing line, sees today's season and outfits that fit it, taps one or narrows the wardrobe with a single tag; adding a piece is photo, one category, save.

FIRST VIEWPORT: Top: the flat name band woven in the chosen season's color (navy ink) with a drawn dashed stitch; the greeting heads it at display size (no caps label above it), one changing line (≤30 characters, never wraps) and the season row. On the band: four care-symbol season buttons acting as the "Heute" control — the current season is preselected on launch (filled in its own season color, which also re-threads every stitch) and sorts the wardrobe and filters Heute, where the date appears; a dashed ring marks the current season when another is chosen. Then "Heute" (or "Für den <Saison>") with season-matching outfits as collage looks (fixed 168px height, width from piece count) scrolling sideways, then at most one quiet notice (backup link before install tip), then "Schrank · N von M Teilen · <Saison>" with a kraft "Filter" tag (category and colour only), a "Lieblinge" toggle tag with a heart, and the active tags, then the 3-column 3:4 photo grid. Red round add button bottom right in thumb reach; tab bar at the bottom with drawn line icons (hanger, shirt, sliders) and small caps labels, the active one in thread red with a stitched underline.

FORM: Pflegeetikett (woven care and name labels, kraft swing tags), position 1 on the ordered list (IMPECCABLE'S PICK, chosen by the user over the rolled Abholschein); seed key be9caa31. Code-led; chosen sketch: .impeccable/mocks/decision/model-pick.html.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Weather is out of scope (no external services); "today" means the current season by month.
