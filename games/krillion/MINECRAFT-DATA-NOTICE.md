# Notices

The MIT license in `LICENSE` covers the source code in this repository. Three things below are
not covered by it: the game data that came from someone else's dataset, the third-party fonts,
and the names the site is branded with.

## Game data derived from other sources

**`src/data/pack-geo.ts` (the Deep Atlas / `/farflung` pack)** is derived from the
[mledoze/countries](https://github.com/mledoze/countries) dataset, which is licensed under the
[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/). That file,
and any database derived from it, is distributed under the ODbL and **not** under the MIT
license: it carries the ODbL's attribution and share-alike terms, and it comes with no warranty.
If you redistribute a modified version of that data, keep this attribution and keep the derived
database under the ODbL.

**Everything else in `src/data/`** (prompts, accepted answers, rarity tiers) was compiled for
this project. `docs/prompt-sources.md` records where each answer list came from: mostly tables
and queries on Wikipedia and Wikidata. Facts themselves are not copyrightable, and the prompt
wording here is original, but the underlying lists are best attributed to those projects —
Wikipedia text is CC BY-SA 4.0 and Wikidata's structured data is CC0 1.0. Keep the source notes
if you reuse the banks.

## Fonts

`@fontsource/jersey-10` and `@fontsource/silkscreen` are bundled as npm packages under the SIL
Open Font License 1.1. The OFL applies to those font files, not to the MIT license above.

## Names and trademarks

The MIT license grants no rights to any trademark, and nothing here implies endorsement.

"Krillion" and the various -illion games are the names of other people's games: this project is
an independent take on the format, inspired by [krillion.io](https://krillion.io) and not
affiliated with it. The themed modes reuse names that belong to others — **Minecraft** is a
trademark of Mojang Synergies AB / Microsoft, **Kegillion** and **Footbillion** likewise belong to
their respective owners — and each is labelled as an unofficial, unaffiliated fan mode in the
site's own copy.

If you fork this project and run it yourself, rename those modes and their routes before you put
them on the public internet.
