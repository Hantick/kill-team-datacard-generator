# AGENTS.md

Context for AI coding assistants. Read this before editing. `README.md` is the player-facing overview; this file is the development briefing.

Paths below are relative to this folder.

## Purpose

**Kill Team Datacard Print Generator** is an unofficial, browser-only editor that turns a Kill Team roster into printable operative and rule datacards.

Kill Team is Games Workshop’s tabletop skirmish game. Official datacards are the small reference cards a player keeps on the table: one landscape card per operative (stats, weapons, abilities), plus portrait cards for faction rules, ploys, equipment, and the operative-selection list.

The app lets a player:

1. Load or author a team as a single JSON file (images live inside the JSON as data URLs).
2. Edit that team in a dark Mantine form.
3. Save the JSON back to disk.
4. Export a print-ready A4 PDF of 63 × 88 mm cards (standard sleeve size), nine to a page, double-sided.

Everything runs in the browser. Teams and images are never uploaded. The open team is kept in the browser and restored when the page is opened again. There is no backend, account system, or rules engine. The app does not play the game or validate Kill Team legality beyond the JSON shape.

## Layout

| Path | Role |
| --- | --- |
| `src/model/` | Team data, schema, file I/O, and the team kept in the browser. No React. |
| `src/editor/` | Form UI. |
| `src/cards/` | PDF drawing. |
| `src/icons/`, `src/official images/` | Printed icons and card textures. |
| `sample-team.json` | Fictional team plus `_instructions` for an LLM that fills a real team JSON. |
| `README.md` | User docs: print settings, LLM fill-in, deploy. |

Typical team workflow:

1. Give an LLM `sample-team.json` and the team’s rules.
2. Save the reply as JSON, check `_missing`, then load it in the editor.
3. Attach PNG/JPEG portraits in the editor. The `image` field is **not** a filesystem path.
4. Export the PDF and print at 100% / actual size, double-sided, flip on the long edge.

## Stack and commands

React 19, TypeScript (strict), Vite, Mantine 9, Zod 4, pdf-lib. Node.js current LTS.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc --noEmit && vite build → dist/
npm run preview
```

There is no test suite. After code changes, run `npm run build`. For UI or print changes, also load a team in the running app and export a PDF. `sample-team.json` is a small fixture for that.

Vite uses relative asset paths so `dist/` works on GitHub Pages and from a folder. Pushes to `main` publish via GitHub Actions when that repo is set up.

## Architecture

Single page: `main.tsx` mounts the team editor. The PDF module is loaded only on export.

```
src/model/     Team data. No React. No imports from editor/ or cards/.
src/editor/    Form UI.
src/cards/     PDF drawing. No imports from editor/.
```

`editor/` and `cards/` meet at export and at the live unit-card preview. The preview draws the same card PDF as print.

### Model

The Zod schema is the source of truth. TypeScript types are inferred from it, never written by hand. Blank values for new entries must stay in sync with the schema. Numbers are stored bare; `+`, `"`, `/`, and `AP` are added only when printed. Images are PNG or JPEG data URLs.

### Editor

The form binds fields by path (for example `units.0.weapons.1.name`) through shared form context. List fields and a few input helpers are the building blocks; the rest of the components each edit one part of a team. Units, faction rules, ploys and equipment collapse to the card name. A collapsed card uses the name styling printed on that card: operatives keep the textured header, white title, and orange bar; faction rules use orange text; strategy ploys use the green bar and white text; firefight ploys use the black bar and white text; faction equipment uses black text in an orange outline on the card background. The collapsed name is 4pt smaller than the app title. An open entry shows a live preview of the printed card, including the back when rules overflow. Collapsing an entry unmounts that preview; opening it again reuses the last drawing until the card data changes. Tab labels show how many entries each section holds. Edits, including an unfinished team, are stored in the browser and loaded again on the next visit. Loading a JSON file replaces that stored team.

### Cards

All card geometry is in **millimetres**. Drawing uses origin at the card’s top-left and y pointing down.

The PDF builder places cards on A4, rotates landscape operative cards, mirrors backs for long-edge duplex, and turns print scaling off. Separate layouts draw operative cards, rule/ploy/equipment cards, and the operative-selection card. Overflow is split onto the back, at most two sides. Rules text supports `**bold**`, bullets, and keyword highlighting. Fonts are Barlow and Share Tech Mono. Card textures live with the official images; the numbered files in that folder are unused leftovers.

## Team JSON

Validated against the team schema. Extra keys such as `_instructions` and `_missing` are ignored on load and dropped on save.

```
teamName, archetypes[]
operatives[]     { criteria, operativeSelections[] { operative, options[] } }
units[]          operative datacards
factionRules[]   type: "factionRule"
strategyPloys[]  type: "strategyPloy"
firefightPloys[] type: "firefightPloy"
equipment[]      type: "factionEquipment" | "universalEquipment"
```

Each datacard: `teamName`, `type`, `name`, `flavorText`, `description`, optional `weapons[]`, optional `activatedAbilities[]`.

Each unit: `name`, `image` (data URL or `""`), `apl`, `move`, `save` (1–6), `wounds`, `weapons[]`, `abilities[]`, `activatedAbilities[]`, `types[]`, `baseSize` (mm).

Each weapon: `type` (`ranged` | `melee`), `name`, `atk`, `hit` (1–6), `dmg: { normal, crit }`, `wr[]`. Multi-profile weapons are separate entries, e.g. `"Burst cannon (focused)"`.

**Invariants**

- An operative selection’s name must equal a unit name exactly, or the file will not load.
- Store numbers without symbols. The printer adds `+`, `"`, `/`, `AP`.
- `save` and `hit` are 1–6.
- `units.image` is a PNG/JPEG data URL or empty. A relative path will not print.
- Empty text is `""`, empty lists are `[]`. Never `null`.
- New schema fields need a default, or old team files will fail to load. Datacard `weapons` and `activatedAbilities` already default to `[]`.
- Activated-ability cost is a number or a string (`"1"`, `"1/2"`, `"1AP"`).
- On save, the team name is copied onto every datacard.

Rules text markup the printer understands:

- `**bold**`
- A line starting with `- `, `• `, or `* ` is a bullet.
- Each newline is a paragraph. Mid-sentence PDF wraps are rejoined when a line is long and does not look finished.
- The team name is painted orange in capitals automatically. Do not wrap it in `**`.
- Known weapon-rule names can be italicised in descriptions.
- A markdown table (`| COLUMN | COLUMN |`, optional `| --- | --- |`, then body rows) is drawn as a rules table on any card: black header, white column names, striped rows.

A unit with `LEADER` in `types` gets the Kill Team icon on the card. The first type is printed in orange.

## Print layout (do not casually change)

- Card size 63 × 88 mm, nine per A4, centred, hairline cut guides.
- Operative cards are landscape and rotated in the slot. Backs are mirrored for long-edge duplex so the two faces line up.
- PDF viewer preference: print scaling none. Users must still print at actual size.
- Overflow continues on the back under the same header. An orange arrow on the front means “continues”. A short card still gets a back (the front is reused).
- Operative-selection card is included only when `operatives` is non-empty.
- Card order: operative selection, units, then faction rules, strategy ploys, firefight ploys, equipment.

Visual language to preserve: orange accent, dark headers, faction vs universal equipment colour, ploy name bars, equipment outlines. Match official Kill Team card structure; do not restyle unless asked. **Black & White print** is a separate render: white paper, light grey headers, no background textures, and dark text on those light bands. Faction rules use a white background in that mode. Strategy, firefight, faction equipment, and universal equipment rails repeat `s`, `f`, `fq`, and `uv` across the full strip.

## Coding conventions

- Prefer the existing small-module style and comments that explain *why*.
- Change the team schema first when the data shape changes. Then blanks, editor, cards, and `sample-team.json`.
- Keep the model free of React and of editor/cards code.
- Infer types from Zod. Do not duplicate interfaces.
- TypeScript: `strict`, `noUnusedLocals`, `noUnusedParameters`.
- UI is Mantine dark, compact, with theme defaults in `src/theme.ts`.
- User preference: short `if` bodies may omit braces and stay on one line; prefer lambdas where they stay readable. Match surrounding code when editing a file.
- Do not add a backend, telemetry, or upload path.
- Do not invent Kill Team rules or stats. Copy from the user-supplied source.

### Adding a field

1. Add it to the team schema (give a default if old files should still load).
2. Give it a starting value with the other blanks.
3. Add an input in the matching editor component.
4. Draw it on the card if it belongs there.
5. Update `sample-team.json` (and its `_instructions` if the meaning is not obvious).

## What to touch for common tasks

| Task | Where |
| --- | --- |
| Team JSON shape / validation | model, then blanks, editor, sample |
| Form UX | editor |
| Card look, overflow, duplex, cut lines | cards |
| Print symbols (`3+`, inches) | model formatting |
| Weapon-rule italics | model weapon-rule names and card rich text |
| Colours / Mantine defaults | card style, theme, styles |

## Legal and data boundaries

- Code is MIT. Fonts are OFL. UI icons are Tabler (MIT). Printed card icons and textures imitate official cards and are not covered by the code license.
- Do not add official rules PDFs, extracted datacard scans, or a team’s rules text to the app tree.
- Do not upload user JSON or images anywhere.
