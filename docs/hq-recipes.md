# Recipes from HQ

HQ is the family's own app, where recipes live in a database. A recipe there can
be sent here with a button. This page says what HQ writes and what it must leave
alone. The site never asks HQ for anything: what it sends is plain files, and
they keep working if HQ stops sending.

This repository is public, so everything that is sent can be read by anyone.

## The short version

- One recipe is one folder: `content/recipes/<id>/`, with `index.md` and photos.
- The folder name is the id. It never changes.
- `origin: hq` in the file says that HQ owns the whole folder.
- Every other folder belongs to this site. HQ never touches it, unless someone
  chooses to let HQ take that recipe over.
- HQ writes nothing outside `content/recipes/<id>/`.

## The id

Made once, the first time a recipe is sent, and then kept in HQ:

- From the English name, or the Icelandic one if there is no English. Lowercase
  `a-z`, `0-9` and single hyphens (ð is d, þ is th, æ is ae, ö is o).
- It is also the address, `/recipes/<id>/`. A new name for the recipe does not
  change it.
- If the folder is already there and HQ did not make it, ask: take over that
  recipe, or use another id, such as `curry-fish-2`.
- If the recipe's `source` in HQ is an address on this site, suggest that id.
- A version gets an id of its own, made from the original's id and the version's
  name, such as `pancakes-vegan`.

## The file

```yaml
---
origin: hq
name: { en: "Pancakes", is: "Pönnukökur" }
date: 2026-12-31
servings: 4
totalTime: 40
nutrition:
  calories: 310
  protein: 9
  carbs: 42
  fat: 11
  credit: "Matvaretabellen 2026, Mattilsynet (CC BY 4.0)"
tags: [baking]
source: "https://example.org/pancakes"
cover:
  image: pancakes.jpg
  plate: [9.8, 19.5, 74.4, 69.9]
ingredients:
  - amount: 2.5
    unit: dl
    name: { en: "Flour", is: "Hveiti" }
  - amount: 1
    unit: piece
    name: { en: "Egg", is: "Egg" }
    note: { en: "a big one", is: "stórt" }
  - name: { en: "Salt", is: "Salt" }
steps:
  - text: { en: "Whisk everything together.", is: "Hrærið öllu saman." }
  - text: { en: "Fry for 1 minute on each side.", is: "Steikið í 1 mínútu á hvorri hlið." }
    photo: pancakes-step2.jpg
---
```

Nothing goes below the last `---`.

| Field | |
|---|---|
| `origin` | Always `hq` |
| `name` | Needed. Not `title`, which Hugo only takes in one language |
| `date` | The day it was first sent. Keep it on updates. Never a day ahead, because the page would be left out until then |
| `version` | Only on a version, see [Versions](#versions) |
| `servings` | What the amounts are for |
| `totalTime` | Minutes. Or `prepTime` and `cookTime`, if they are known apart |
| `nutrition` | For one serving, whole numbers. Only when HQ has everything it needs to work them out. `credit` names the food table when its numbers are used |
| `tags` | In English, lowercase. These also fill the mood buttons on the front page: `pasta`, `chicken`, `beef`, `fish`, `soup`, `handheld`, `sides`, `baking` |
| `source` | A web address or a few words. An address on this site is not shown |
| `cover.image` | The main photo |
| `cover.plate` | The box around the plate, `[left, top, right, bottom]` in percent of the photo. The site cuts the dish out with it. Without it the whole photo is shown |
| `ingredients` | In order. For headings, use `- name: {...}` with `items:` for every group |
| `steps` | In order, each with at most one `photo` |

`note` on an ingredient says something about the ingredient, such as "400 ml can".

Leave out what is not known. Only `origin`, `name` and `date` have to be there.

**Notes and comments stay in HQ.** There is no field for them. That includes HQ's
description, because the family writes things like "too much onion for" someone in
it. Any field that is not listed here stops the check.

**Languages.** `name`, `note` and `text` take `{ en: "...", is: "..." }`.
With only one of them, leave the other out and that one is always shown. The site
has an EN/IS button, starts in English and remembers the choice. The site's own
words, such as "Ingredients", are in English.

**Text** is plain text. Markdown and HTML show up as they are written. Quote every
text the way JSON does (`serde_json::to_string`), which YAML reads the same way.

**Units** are the same words as in HQ, and are listed in `data/units.yaml`: `g`,
`kg`, `ml`, `dl`, `l`, `tsp`, `tbsp`, `piece`, `clove`, `slice`, `bunch`, `can`,
`package`, `pinch`. A new unit in HQ has to be added there first. The note
on an ingredient doesn't change with the servings.

## Versions

The same as in HQ: every version belongs to the original, never to another
version, and is a whole recipe with its own ingredients, steps, photo and
servings. Here, each one is its own folder and address. A version adds this:

```yaml
version:
  of: pancakes
  label: { en: "Vegan", is: "Vegan" }
```

- `of` is the id of the original, and `label` is the version's name in HQ. Both
  are needed. The original has no `version`, and is called "Original" or
  "Upprunaleg" on the page.
- `name` is the dish, the same on all of them. Don't add the label to it.
- What HQ keeps only on the original has to be written into every version: `name`,
  `tags` and `source`.

The front page shows the dish once and says how many versions there are. The card
opens the original, and the search finds the ingredients of all of them. The
recipe page has a button for each version. The original comes first, then the
others by `date`, and by id on the same day.

**Sending only some.** Any of them can be sent, with or without the original. Give
the original its id the first time any version is sent, and keep it even if the
original is never sent. That id must not be used for another recipe. Without the
original, the oldest version is the one on the front page. If the original comes
later, it takes its place by itself.

`of` can also be an old recipe that is already here. Then it is shown as the
original, and nothing in it changes.

**The button** is about the version that is open. Each version has its own hash.
Changing the name, tags or source of the original changes all of them, so offer
to update every version that was already sent, in one commit. Don't send a
version that has never been sent without asking.

**Removing.** Ask if it is only this one, or all versions. Removing the original
leaves the others working, and the oldest one takes its place on the front page.
Its own address stops working. The same goes for archiving in HQ, where archiving
the original hides all the versions.

## Photos

- JPEG, at most 1600 px on the longer side, already turned the right way up.
- Named after the id: `<id>.jpg`, `<id>-step2.jpg`.
- Saved again without any metadata, so nothing says where or when they were
  taken. Do it on the server even if the browser already did.

## Sending

HQ keeps its own clone, used for nothing else, and its own deploy key with write
access to this repository only. Then the key can be taken away without touching
anything else. Nothing is sent on a schedule.

1. `git fetch`, then `git reset --hard origin/main`. Never merge: the history
   here may be rewritten.
2. Compare the folder with what HQ sent last time (see below).
3. Empty the folder and write all of it again, photos too.
4. Check it: `hugo --destination <a temporary folder>`, with the version in
   `.github/workflows/hugo.yaml`. If it fails, show the message and stop.
5. One commit with everything in it, and push to `main`. If the push is refused,
   start again from 1. Never force it.

The site is updated a few minutes after the push.

The check stops on a field that is not in this guide, a version of a version, an
unknown unit, a missing name or photo, a photo with a location, text below the
front matter, and links to a recipe that is gone.

## Staying in sync

It goes one way, from HQ to here, and only when someone presses the button.

**Changed in HQ since it was sent.** Compare what would be sent now with what was
sent last:

1. Make the text of `index.md` with the same code that sends it. The same recipe
   has to give the same text every time: fields in a fixed order, and the first
   `date`.
2. Take the SHA-256 of that text and of each photo's file name and id in HQ, in
   order. Use the ids and not the photo files, because saving a JPEG again can
   change it.
3. Compare with the hash kept from the last push that went through.

Don't go by the time the recipe was last saved. A renamed ingredient or new
nutrition numbers change what is sent without the recipe being saved, and a vote
changes nothing here. This needs no internet, so it can be done each time the
recipe is opened.

| | The button |
|---|---|
| Never sent, or removed | Add to svangur |
| Same hash | Nothing to do, only a link to the page |
| Another hash | Update on svangur |

If a recipe is archived in HQ, it stays here until someone also removes it from
svangur, so ask then.

**Changed by hand here.** This shows when something is about to be sent, after the
`git fetch`. After each push, HQ keeps
`git rev-parse HEAD:content/recipes/<id>`. It only depends on what is in the
folder, so it also survives a rewritten history. If it is different the next
time, someone changed the recipe here. Ask before replacing it. The old text
stays in the git history.

**Taking over a recipe that is already here.** Same id, so the address and links
keep working. Copy `date` and `cover.plate` from the old file, and `plate` only if
it is the same photo. The old text is replaced, so `## Tips` and `mealprep` go
away unless they are in HQ.

**Removing.** Delete the folder, check, commit and push. If the check says that
another recipe links to it, or that it is in `data/mealplan.yaml`, change that
first. The recipe stays in the git history. If it is sent again later, use the
same id.

## Never send

Names or initials of family members, votes, comments, descriptions, notes, who
cooked what, the meal plan, what is at home, or any address of HQ. The check can't read what a step or an
ingredient note says, so show the whole text before every send.

## If HQ stops sending

Take away its deploy key. The recipes stay as they are. Delete the `origin: hq`
line from a recipe to edit it here from then on.

In HQ, keep the id, the plate box, the first date and the two hashes in a table
of their own, and not on the recipe. Then this can be removed from HQ by deleting that table,
the clone and the code that sends.
