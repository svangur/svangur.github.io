# Svangur

A personal recipe site ("svangur" is Icelandic for *hungry*), built with
[Hugo](https://gohugo.io/). There is no theme and nothing is loaded from other
servers: every layout, style and script is in this repository.

The design is called "Hungry?": an amber top, dishes cut out as plates, a
"What are you in the mood for?" row, and a cooking view that shows one step at
a time.

Every push to `main` builds and publishes the site through GitHub Actions.

## Work on it

Hugo **extended** 0.164.0 is the only thing needed. The workflow pins the same
version in `.github/workflows/hugo.yaml` (`HUGO_VERSION`), so change both
together.

```sh
hugo server -D --disableFastRender
```

Open <http://localhost:1313>. `-D` also shows drafts, which are left out of the
published site. The first build takes about 20 seconds because it resizes every
photo; after that it is instant. If a deleted page keeps showing up, stop the
server, delete `public/` and `resources/`, and start again.

## Write a recipe

```sh
hugo new content recipes/beef-tacos
```

This makes a folder with an `index.md`. Photos go in the same folder.

- **Folder name**: the English name of the dish, lowercase with hyphens. It
  becomes the address.
- **Cover photo**: `beef-tacos.jpg`, named after the folder.
- **Other photos**: `beef-tacos-something.jpg`.

```yaml
---
title: "Beef tacos"
date: 2026-08-03
draft: false
description: "One short line, shown under the title."
summary: "Usually the same line."
prepTime: 15                 # minutes. Leave out what you do not know.
cookTime: 30
servings: 4
nutrition:                   # optional, for one serving
  calories: 350              # also: protein, carbs, sugar, fiber, fat (g), sodium (mg)
tags: [dinner, beef, handheld]
source: "https://..."        # optional, a video or the original recipe
cover:
  image: beef-tacos.jpg
  alt: "Beef tacos"
ingredients:
  - "500 g ground beef (12%)"
  - "½ onion"
  - "salt and pepper"
mealprep:                    # optional: yields, fridge, freezer, reheat
  fridge: "3-4 days"
---

## Instructions

1. Brown the beef.

   ![Beef in the pan](beef-tacos-pan.jpg)

2. Simmer for 10 min.

## Tips

- Real cooking tips. No names, and nothing about who liked what.
```

**Ingredients**: amount, unit, name, then a note in brackets. The amount has to
come first, because that is what the servings buttons change. Units that are
understood: kg, g, ml, dl, l, tbsp, tsp, can, dós, krukka, pakki, slice,
squeeze, bunch, portion. Numbers in the note change too, unless it says "a
person", "á mann" or has a %. To split the list into groups:

```yaml
ingredients:
  - name: "Sauce"
    items:
      - "400 g crushed tomato"
```

**Private details in photos**: phones save the place a photo was taken. Turn on
the guard once in each new clone:

```bash
git config core.hooksPath .githooks
```

It takes the location, time and phone details out of each JPEG or PNG when it is
committed, and refuses other photo formats. It also stops a push that has an
uncleaned photo in its history, and the publishing workflow checks once more.
Photos uploaded on github.com skip the guard, so add photos from a computer.

**The plate**: the box around the plate in the cover photo goes in
`data/plates.yaml`, under the folder name, as `[left, top, right, bottom]` in
percent. The site rounds it into an ellipse. Build once without `photo`, and the
warning says what to put there. If the cover is changed later, the old box is not
used and the build warns again. Without a box the whole photo is used, and
without a cover an empty plate with the first letter is shown.

**The text** can have three sections: `## Instructions`, `## Photos` and
`## Tips`. Any other `##` heading stops the build. Use `### Sauce` inside the
instructions to split them up. A photo belongs to the step above it when it is
indented three spaces.

**Timers** come by themselves: "10 min", "5-6 mín" or "6 minutes and 30
seconds" in a step gives it a timer button. The longest time in the step wins.

**Links to other recipes** use
`[Pico de Gallo]({{< relref "/recipes/pico-de-gallo" >}})`, which stops the
build if the recipe does not exist.

## Recipes from HQ

Recipes can also come from the family's app, in two languages and with amounts
as numbers. They have `origin: hq` at the top. Change those in HQ, not here. The
format and the rules are in [docs/hq-recipes.md](docs/hq-recipes.md). A recipe
written by hand can use the same fields, without the `origin` line. That also goes
for `version`, which puts versions of a dish together.

A recipe written by hand in that shape can also have these, each in two languages
if you like, such as `{ en: "...", is: "..." }`:

- `tips:` is a list. Use it instead of `## Tips`, which has only one language.
- `mealprep:` takes both languages in each line.

`description` and `summary` only take plain text in one language. Steps are either
in `steps:` or under `## Instructions`, never both.

**Not finished**: `incomplete: true` puts a "Not finished yet" label on the recipe and
its card. Take the line out when the recipe is complete. Keep what is missing out of
the file, since everyone can read it here. HQ never sends this.

## The front page

- **Mood buttons** are listed in `hugo.toml` under `params.moods`. Most of them
  are simply a tag. Empty ones are left out.
- **Search** looks at titles, tags and ingredients. It ignores accents, knows
  the common ingredients in both languages, and forgives one wrong letter. The
  word pairs are at the top of `assets/js/home.js`.
- **The big plate** is a random recipe with steps, nutrition, times and a plate
  cut-out.
- **This week** comes from `data/mealplan.yaml` and only shows when there is a
  week that contains the day the site was built. The workflow also builds every
  Monday for this reason. GitHub turns that off after 60 quiet days.

## The cooking view

One step at a time in large text. Timers keep running when you move on, and
they make a sound when time is up. The screen stays on where the browser allows
it, which needs https. Ticked ingredients, servings and the current step are
kept on the device for 12 hours.

## Colours and type

Ayu Light and Ayu Mirage, as variables at the top of `assets/css/site.css`. The
site follows the phone or computer until someone presses the sun or moon.
Buttons are at least 44 px high.

The typeface is Bricolage Grotesque, kept in `assets/fonts/`. If the file
`assets/fonts/bricolage-grotesque.woff2` is missing, the system font is used.

## Not meant to be found

Every page says noindex, `robots.txt` denies all crawling, and there is no feed
or sitemap. Anyone with the link can still open the site. Keep it that way
unless Raggi says otherwise.

## Where things are

| Path | What |
|---|---|
| `hugo.toml` | Settings and the mood buttons |
| `layouts/baseof.html` | The frame around every page |
| `layouts/home.html` | Front page |
| `layouts/recipes/single.html` | Recipe page and cooking view |
| `layouts/_partials/functions/plate.html` | Cuts the plate out of the cover |
| `layouts/_partials/functions/ingredient.html` | Splits an ingredient line |
| `layouts/_markup/render-image.html` | Resizes photos in the text |
| `layouts/_partials/functions/text.html` | Shows a text in one or both languages |
| `layouts/_partials/functions/check-hq.html` | Checks recipes from HQ |
| `layouts/term.html` | Old tag pages, sent to the front page |
| `assets/css/site.css` | All styles, also for print |
| `assets/js/` | `site.js` theme button, `home.js` front page, `recipe.js` recipe page |
| `data/mealplan.yaml` | The weekly plan |
| `data/plates.yaml` | Where the plate is in each cover |
| `data/units.yaml` | Units in both languages |
