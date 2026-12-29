# For whoever looks after the code

How to change the words and photos is in the [README](README.md). This page is about everything behind them.

## How it works

Every change to `main` starts `.github/workflows/publish.yml`:

1. `tools/look-over.ts --tidy` completes new papers from their DOI (`tools/papers.ts`, from Crossref), makes new photos upright and light and removes their location, and checks everything in `content/`. What it completed is saved to the repository.
2. If something cannot be shown, the run stops, the site stays as it was, and whoever made the change gets a comment on their commit, which GitHub also sends by email.
3. Otherwise `build.ts` makes the pages and pictures, and they are published.

| Folder | What is in it |
|--------|---------------|
| `content/` | The words, in YAML. `src/plain.ts` reads it more kindly than usual; `src/content.ts` lists the fields of each file |
| `photos/` | Photos as they were uploaded. `src/photos.ts` makes the web copies and `src/face.ts` finds the face for portraits |
| `src/data/` | Settings the group does not edit: funders and their logos, figures, credits, citations, papers from before the group |
| `src/engine.ts` | Every page |
| `styles/atlas/` | The design: the home page, colours, drawings and motion |
| `assets/` | Engravings, figures, logos and portraits, ready for the web |

To add a field, name it in `src/content.ts`, use it in `src/engine.ts`, and describe it at the top of its file.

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
3. Add it under `figures` in `src/data/research.json`, in its area, with its number, its paper and its licence (`lic`: `by`, `by-nc` or `by-nc-nd`; `by` if left out)

Use only a paper whose first page names a Creative Commons licence. One marked ND must be shown whole. For any other paper, ask the publisher first.

## Portraits

A photo named in `content/people.yml` is cropped round the face and keeps its own background. For a portrait cut out like the others, run `bun tools/portraits.ts <folder>` on a Mac, with each photo named by the person's name, such as `antara-roy.jpg`, and leave out the `photo` line in `people.yml`.

If hair looks rough at the edge, use the three-step way described at the top of `tools/portraits.ts`: it lets a stronger free program draw the outline, on your own computer. Never patch a cut-out by hand: if a photo does not cut cleanly, show the whole photo.

## Keeping the site light

The build makes every picture in several sizes and in two formats, and each screen takes the smallest one that is sharp enough. After adding or changing a picture, run `bun tools/quality.ts`: it finds the lightest file that still looks like the original, and saves the setting in `assets/quality.json`. A picture without a setting is served at a high one.

## Whose pictures these are

The old engravings are in the public domain, and the micrographs and paper figures keep their own licences. Each one is credited beside the picture and at the foot of every page. Photos of people belong to the group.
