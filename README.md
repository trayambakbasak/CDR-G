# Cardiometabolic Diseases Research Group

The website of Dr. Trayambak Basak's research group at IIT Mandi: https://trayambakbasak.github.io/CDR-G/

Every change to the `main` branch is built and published by itself in a few minutes. Nothing needs to be installed to edit the text.

## Change something

Open the file on GitHub, press the pencil, edit, and commit.

| To change | Edit |
|-----------|------|
| A news item | `content/news.json`, newest first |
| A paper | `content/papers.json`: add it once and it reaches the list, its area, its authors and the filters |
| An event with photos | `content/life.json`, and the photos (see below) |
| A person | `content/people.json`, and a photo named by their id |
| Research text, findings, figures | `content/research.json` |
| The group's email, everywhere on the site | `email` in `content/lab.json` |
| Address, map, funding, courses, how to join | `content/lab.json` |
| Credits under the pictures | `content/art.json` and `content/credits.json` |
| Citation numbers | nothing, they update themselves (see below) |

If a change does not appear, open the **Actions** tab: a red mark means the edited file has a mistake, usually a missing comma or quote.

## See it on your own computer

Install [Bun](https://bun.sh), then:

```
bun install
bun build.ts
```

Open `dist/index.html`. `bun tools/check.ts` reads every page like a visitor, on a phone, a tablet and a laptop, and says what is wrong. It needs Google Chrome.

## Light and dark

The switch in the menu turns the site dark. Until a reader uses it, the site follows their device. `styles/atlas/style.css` gives every ground and ink a name; `styles/atlas/night.css` holds their night values and the two rules that keep the colours together. A picture printed in dark ink has a dark copy, `name-dark`, made by `bun tools/dark.ts`. Figures from papers stay as published, on white. After a change, run `bun tools/check.ts --dark` as well.

## Citation numbers

Every Monday and Thursday GitHub reads the numbers from the public Google Scholar profile (`tools/cites.ts`). If they have changed, it saves them in `content/citations.json` and publishes the site. To do it at once, open **Actions**, choose **Citations**, and press **Run workflow**.

If the page cannot be read, or a number looks wrong, the last good numbers stay with their own month. A red mark on **Citations** means they are two months old: copy the numbers into `content/citations.json` by hand, or see what the run says.

## Figures from papers

The Research page shows figures from the group's own papers, exactly as published.

1. Save the figure as a PNG in `assets/plates/`, and add a line for it in `tools/figures.ts`
2. Run `bun tools/figures.ts`
3. Add it under `figures` in `content/research.json`, with its number, its paper and its licence (`lic`: `by`, `by-nc` or `by-nc-nd`; `by` if left out)

Use only a paper whose first page names a Creative Commons licence. One marked ND must be shown whole. For any other paper, ask the publisher first.

## Event photos

`bun tools/photos.ts <folder>` makes the web copies for the Lab life page and removes camera and location data. Name each file as you call it in `content/life.json`, such as `defence-1.jpg`. Use only real photographs, and ask the people in them first.

## Photos of people

`bun tools/portraits.ts <folder>` turns ordinary photos into the matching set. Name each file by the person's id, such as `antara-roy.jpg`. It needs a Mac.

If hair looks rough at the edge, use the three-step way described at the top of `tools/portraits.ts`: it lets a stronger free program draw the outline, on your own computer. Never patch a cut-out by hand: if a group photo does not cut cleanly, show the whole photo.

## Keeping the site light

The build makes every picture in several sizes and in two formats, and each screen takes the smallest one that is sharp enough. After adding or changing a picture, run `bun tools/quality.ts`: it finds the lightest file that still looks like the original, and saves the setting in `assets/quality.json`. A picture without a setting is served at a high one.

## Whose pictures these are

The old engravings are in the public domain, and the micrographs and paper figures keep their own licences. Each one is credited beside the picture and at the foot of every page. Photos of people belong to the group.
