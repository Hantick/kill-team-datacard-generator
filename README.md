# Kill Team Datacard Print Generator

Use the generator at [hantick.github.io/kill-team-datacard-generator](https://hantick.github.io/kill-team-datacard-generator/).

Editor for Kill Team datacards. Build a roster, then export printable cards for operatives, faction rules,
ploys, and equipment. Cards are TCG size, 63 × 88 mm. A team is loaded from and saved to a single JSON file,
images included. It runs entirely in the browser, so teams and images are never uploaded.
The team open in the editor is kept in this browser, and comes back if the page is closed and opened again.

## Buy me a coffee or beer 🍻
<a href="https://paypal.me/hantick" target="_blank" rel="noopener noreferrer">
    <img src="https://www.paypalobjects.com/marketing/web/logos/paypal-mark-color.svg" alt="PayPal" height="40"></a>


React + TypeScript + Vite + Mantine. Requires a current Node.js LTS.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and build to dist/
```

## Structure

| Path | Contents |
| --- | --- |
| `src/model/` | The team data, with no React: schemas and types (`team.ts`), starting values (`blanks.ts`), datacard sections (`datacards.ts`), reading and writing files (`teamFile.ts`, `imageFile.ts`), the team kept in the browser (`teamDraft.ts`), display formatting (`format.ts`) |
| `src/editor/` | The form. `TeamEditor.tsx` is the page, `fields.tsx` and `ListField.tsx` are the building blocks, the other components each edit one part of a team |
| `src/cards/` | The PDF export. `teamPdf.ts` lays out the pages, `operativesCard.ts`, `unitCard.ts` and `datacard.ts` draw the cards, `sides.ts` splits long ones over several sides, the rest are drawing helpers. |
| `src/icons/` | Icons printed on the cards, matched to the official datacard symbols |
| `src/official images/` | Operative card textures: the card background, the header, and the portrait well |
| `src/theme.ts`, `src/styles.css` | Colours and component defaults |
| `public/share.jpg` | Preview image for shared links |
| `sample-team.json` | Made-up team with instructions for an LLM, see below |
| `.github/workflows/deploy.yml` | Publishes the site, see below |

## Conventions

- `model/team.ts` is the single source of truth. Types are inferred from its schemas, never written by hand.
- `model/` does not import from `editor/` or `cards/`. The form and the card drawing meet when a PDF is exported and when a card shows its live preview.
- Editor components take a `path` into the team, such as `units.0.weapons.1`, and read the form from context.

## Printing

Cards are 63 × 88 mm, nine to an A4 page. Print double-sided, flip on the long edge, at 100% / "actual size",
not "fit to page". Each front page is followed by the matching backs, mirrored so the two sides line up.

**Black & White print** draws the same cards for a black-and-white printer: white card backgrounds, light grey
headers, and no photographic textures. The printer can still turn the remaining colours grey. The strip under the
header repeats `s` on strategy ploys, `f` on firefight ploys, `fq` on faction equipment, and `uv` on universal
equipment, cut off at both edges of the card. That export is saved as the team name followed by `Black & White`.

Every card has a back. Rules that do not fit on the front continue there, under the same header. A card whose
rules fit on the front gets a placeholder back. An orange arrow on the front means the rules continue.

Rule texts, effects and descriptions understand a little formatting:

- `**bold**` makes text bold.
- A line starting with `- ` is a bullet, and every new line starts a new paragraph. Line breaks in the middle of a
  sentence, as in text copied from a PDF, are ignored.
- The team's own name is printed in orange capitals.
- A rules table is written as a markdown table: a header row of column names, an optional separator row of dashes, then the body rows. Each row starts and ends with `|`. The header is black with white column names, and the rows alternate grey and white.

## Filling in a team with an LLM

Give an LLM `sample-team.json` together with the team's rules, and save its reply as a `.json` file. **Sample JSON**
downloads the sample, and **Copy AI Prompt** copies a short prompt, with the sample, that asks an AI to build the file. Load the reply in the
editor, then add the images there. Anything the LLM could not
find in the rules is listed under `_missing` in its reply. Check that list before loading, because the editor ignores it
and leaves it out when the team is saved.

## Publishing

The live site is [hantick.github.io/kill-team-datacard-generator](https://hantick.github.io/kill-team-datacard-generator/).
The source is at [Hantick/kill-team-datacard-generator](https://github.com/Hantick/kill-team-datacard-generator).
Every push to `main` builds the site for GitHub Pages. Publishing needs the repository to be public, and
**Settings → Pages → Source** set to **GitHub Actions**. The build uses relative paths, so `dist/` also works in any
folder of another web server.

## Adding a field

1. Add it to the schema in `model/team.ts`.
2. Give it a starting value in `model/blanks.ts`. The type checker points at the spot.
3. Add an input for it in the matching `editor/` component.
4. Draw it in `cards/unitCard.ts` or `cards/datacard.ts` if it belongs on the card.
5. Add it to `sample-team.json`, with an instruction if its meaning is not obvious.

Team files saved before the change will not load unless the new field has a `.default()` in the schema.

## License

The code is under the [MIT License](LICENSE). The fonts in `src/cards/fonts/` are under the SIL Open Font License, which
is included next to them. The icons are from [Tabler Icons](https://tabler.io/icons), under the MIT License,
copyright Paweł Kuna.

This project is based on [Tane](https://github.com/tane-n)’s [kt_card_generator](https://github.com/Tane-N/kt_card_generator).

This is an unofficial fan project, not affiliated with or endorsed by Games Workshop. Kill Team and its rules, names and
artwork belong to Games Workshop and are not covered by the license.
