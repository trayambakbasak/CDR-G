# Cardiometabolic Diseases Research Group

The website of Dr. Trayambak Basak's research group at IIT Mandi: https://trayambakbasak.github.io/CDR-G/

This page explains how to change it. You need a web browser and your GitHub account. You don't need to know any code.

## Change the website in three steps

1. **Open** what you want to change, from the table below. It opens as a page of plain text.
2. **Edit** the words. To add something, copy an item that is already there, paste it above, and change the words.
3. **Save** with the green **Commit changes...** button at the top right, then press **Commit changes** once more.

The website updates by itself in two or three minutes.

| What | Open this |
|------|-----------|
| News | [news.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/news.yml) |
| Awards | [awards.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/awards.yml) |
| Projects and funding | [projects.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/projects.yml) |
| Papers | [papers.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/papers.yml) |
| People and alumni | [people.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/people.yml) |
| Events, with photos | [events.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/events.yml) |
| Dr. Basak's posts and duties, contact, joining, courses | [lab.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/lab.yml) |
| The words on the Research page | [research.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/research.yml) |
| **Add photos** | [Upload to the photos folder](https://github.com/trayambakbasak/CDR-G/upload/main/photos) |

Each file begins with a short note on what you can write in it.

## Add a news item

Open [news.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/news.yml). Click the copy button on this box, paste it above the first item, and change the words:

```yaml
- date: 2027
  text: Asha Rao wins the best poster prize at the annual meeting in Chennai.
  photo: poster-prize.jpg
  link: https://www.example.org/meeting
  home page: yes
```

Only `date` and `text` are needed. Delete the lines you don't want. With `home page: yes` it is also shown on the home page, which holds the newest three.

## Add a photo

1. Open the [photos folder](https://github.com/trayambakbasak/CDR-G/upload/main/photos), drag the photo in, and press **Commit changes**. Photos straight from a phone are fine.
2. Write its name in the item it belongs to, such as `photo: poster-prize.jpg`.

The photo is turned upright, made the right size, and put in place by itself.

## Add an award

Open [awards.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/awards.yml) and paste this above the first item:

```yaml
- year: 2027
  award: Best poster, annual meeting, Chennai
  who: Asha Rao
  photo: poster-prize.jpg
```

Leave out `who` for an award of Dr. Basak's. It then goes under Honours.

## Add a project

Open [projects.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/projects.yml) and paste this above the first item:

```yaml
- title: How collagen stiffens the diabetic heart
  funder: DBT
  years: 2027 to 2030
  about: We follow collagen in diabetic hearts, from the first weeks to heart failure.
```

For a funder that is not on the site yet, write its full name. Upload its logo to the photos folder and add a line such as `logo: funder-logo.png`.

## Add a paper

Open [papers.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/papers.yml) and paste this above the first item, with the DOI of the paper:

```yaml
- doi: 10.1038/s41586-021-03819-2
  area: fibrosis
```

The title, authors, journal and year are filled in by themselves. The area is `fibrosis`, `modifications`, `structure` or `biomarkers`, or `collaboration` for work led by others. If Dr. Basak is a corresponding author, add the line `corresponding: yes`.

## Add a person

Open [people.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/people.yml) and paste this above the line that says Alumni:

```yaml
- name: Asha Rao
  role: PhD scholar
  since: 2027
  works on: Collagen in the diabetic heart
  area: fibrosis
  studied: MSc in Biochemistry, University of Mysore
  name in papers: Rao A
  photo: asha-rao.jpg
```

A photo that looks at the camera, with some space around the head, works best.

## When someone leaves

Open [people.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/people.yml) and add two lines to their entry. They move to the alumni by themselves:

```yaml
left: 2031
  now: Postdoc at the University of Oxford
```

## Add an event with photos

First upload the photos to the [photos folder](https://github.com/trayambakbasak/CDR-G/upload/main/photos). Then open [events.yml](https://github.com/trayambakbasak/CDR-G/edit/main/content/events.yml) and paste this above the first item:

```yaml
- title: Lab trip to Prashar Lake
  date: 12 March 2027
  photos:
    - lake-1.jpg: The group on the shore, with the temple behind them
    - lake-2.jpg: Lunch on the grass
```

The words after each photo are for people who cannot see it. In a news item, the line `event: Lab trip to Prashar Lake` makes a link to these photos.

## Change or remove something

To change something, open the file, correct the words, and press **Commit changes**. To remove something, delete all its lines, from its dash to the next dash.

## If the website does not change

- **Wait three minutes and reload the page.**
- **If something in the text cannot be shown**, the website stays as it was. GitHub sends you an email that names the line and says what to correct.
- **To see how it is going**, open the [list of updates](https://github.com/trayambakbasak/CDR-G/actions/workflows/publish.yml). A green tick means it is on the website. A red cross means something needs to be corrected; click it to read what.
- **To undo a change**, open the file, press **History**, and look at the version before. You can copy the old words back.

You cannot break the website this way: until everything can be shown, the last good version stays.

## Good to know

- **Everything here is public**, including every photo you upload, also ones you delete later. Ask the people in a photo first. On an iPhone, press Options when you share a photo and turn off Location.
- **The citation numbers update themselves**, twice a week, from Google Scholar.
- **Figures, colours and layout** are in the code. See [CODE.md](CODE.md).
