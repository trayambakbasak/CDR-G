# For whoever looks after the code

How to change the words and photos is in the [README](README.md). This page is about everything behind them.

## How it works

Every change to `main` starts `.github/workflows/publish.yml`:

1. `tools/tidy.ts` puts changes from the edit page in their place, completes new papers from their DOI and looks up the licence of a figure (`tools/papers.ts`, from Crossref), makes new photos upright and light and removes their location. The result is saved to the repository.
2. `tools/look-over.ts` checks everything in `content/`. If something cannot be shown, the run stops, the site stays as it was, and whoever made the change gets a comment on their commit, which GitHub also sends by email.
3. Otherwise `build.ts` makes the pages and pictures, and they are published.

| Folder | What is in it |
|--------|---------------|
| `content/` | The words, in YAML. `src/plain.ts` reads it more kindly than usual; `src/fields.ts` lists the fields of each file; `src/content.ts` checks them |
| `content/changes/` | Changes from the edit page, for the moment between saving and `tools/tidy.ts` |
| `src/edit/` | The edit page, `edit.html` |
| `photos/` | Photos as they were uploaded. `src/photos.ts` makes the web copies and `src/face.ts` finds the face for portraits |
| `src/data/` | Settings the group does not edit: funders and their logos, figures, credits, citations, papers from before the group |
| `src/engine.ts` | Every page |
| `styles/atlas/` | The design: the home page, colours, drawings and motion |
| `assets/` | Engravings, figures, logos and portraits, ready for the web |

To add a field, name it in `src/fields.ts`, use it in `src/content.ts` and `src/engine.ts`, ask for it in `src/edit/forms.ts`, and describe it at the top of its file.

## Research sections

Each area is a file in `content/research/`, with a list of sections. `src/sections.ts` draws the eight templates and `styles/atlas/sections.css` styles them. Sections with a `design` were drawn by hand; their settings are in `src/data/research.json`.

`src/look.ts` gives the others their look. The colours are a walk through a Markov chain that remembers two sections:

- every ground is a state, and `joins` says how well one follows another
- a `mood` (`atlas`, `warm`, `cool`, `fresh`) says how much each ground is liked
- two grounds of one family never meet, by day or by night, and none comes back within three
- a drawing stands only where it can be seen, sides alternate, and room is kept for what hangs over an edge
- the walk is drawn from the words of the heading and the number in `look`, so it is always the same for the same section

To add a ground, give it a day and a night colour in `src/look.ts` and its inks in `sections.css`, then run the checks. `src/press.ts` takes the paper away from an uploaded drawing.

## The edit page

It has no server and holds no key. A change is kept in the browser as a small text (`src/change.ts`) until it is saved as a new file on GitHub, where the editor is signed in. The preview uses `src/sections.ts` and `src/look.ts`, the same code as the site. Each change carries a mark of what it replaces, so nothing newer is ever overwritten.

## See it on your own computer

Install [Bun](https://bun.sh), then:

```
bun install
bun tools/look-over.ts
bun build.ts
```

The pages are in `dist/`. Open them through a local web server: browsers block some of the drawings when a page is opened as a file.

## Checks

| Command | What it tries |
|---------|---------------|
| `bun tools/look-over.ts` | what is in `content/` and `photos/` |
| `bun tools/try-content.ts` | the reader, on everyday slips and on real mistakes |
| `bun tools/try-readme.ts` | every recipe in the README, copied as it stands |
| `bun tools/try-edit.ts` | the edit page, used like a person would, up to the finished site. Needs Google Chrome, and `bun build.ts` first |
| `bun tools/check.ts` | every page like a visitor, on a phone, a tablet and a laptop. Needs Google Chrome. Also with `--wide` and `--dark` |

## Light and dark

The switch in the menu turns the site dark. Until a reader uses it, the site follows their device. `styles/atlas/style.css` gives every ground and ink a name; `styles/atlas/night.css` holds their night values and the two rules that keep the colours together. A picture printed in dark ink has a dark copy, `name-dark`, made by `bun tools/dark.ts`. Figures from papers stay as published, on white. After a change, run `bun tools/check.ts --dark` as well.

## Citation numbers

Every Monday and Thursday GitHub reads the numbers from the public Google Scholar profile (`tools/cites.ts`). If they have changed, it saves them in `src/data/citations.json` and publishes the site. To do it at once, open **Actions**, choose **Citations**, and press **Run workflow**.

If the page cannot be read, or a number looks wrong, the last good numbers stay with their own month. A red mark on **Citations** means they are two months old: copy the numbers into `src/data/citations.json` by hand, or see what the run says.

## Figures from papers

The Research page shows figures from the group's own papers, exactly as published.

1. Save the figure as a PNG in `assets/plates/`, and add a line for it in `tools/figures.ts`
2. Run `bun tools/figures.ts`
3. Add a section with `template: figure` to its area in `content/research/`, with its number, its paper and its licence

Use only a paper whose first page names a Creative Commons licence. One marked ND must be shown whole. For any other paper, ask the publisher first.

## Portraits

A photo named in `content/people.yml` is cropped round the face and keeps its own background. For a portrait cut out like the others, run `bun tools/portraits.ts <folder>` on a Mac, with each photo named by the person's name, such as `antara-roy.jpg`, and leave out the `photo` line in `people.yml`.

If hair looks rough at the edge, use the three-step way described at the top of `tools/portraits.ts`: it lets a stronger free program draw the outline, on your own computer. Never patch a cut-out by hand: if a photo does not cut cleanly, show the whole photo.

## Keeping the site light

The build makes every picture in several sizes and in two formats, and each screen takes the smallest one that is sharp enough. After adding or changing a picture, run `bun tools/quality.ts`: it finds the lightest file that still looks like the original, and saves the setting in `assets/quality.json`. A picture without a setting is served at a high one.

## Whose pictures these are

The old engravings are in the public domain, and the micrographs and paper figures keep their own licences. Each one is credited beside the picture and at the foot of every page. Photos of people belong to the group.
