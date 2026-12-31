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
- A version of a recipe is a recipe of its own, with its own id and a name that
  tells them apart.

## The file

```yaml
---
origin: hq
name: { en: "Pancakes", is: "Pönnukökur" }
about: { en: "Thin ones, for rolling up.", is: "Þunnar, til að rúlla upp." }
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
| `about` | HQ's description. Shown under the name |
| `date` | The day it was first sent. Keep it on updates. Never a day ahead, because the page would be left out until then |
| `servings` | What the amounts are for |
| `totalTime` | Minutes. Or `prepTime` and `cookTime`, if they are known apart |
| `nutrition` | For one serving, whole numbers. Only when HQ has everything it needs to work them out. `credit` names the food table when its numbers are used |
| `tags` | In English, lowercase. These also fill the mood buttons on the front page: `pasta`, `chicken`, `beef`, `fish`, `soup`, `handheld`, `sides`, `baking` |
| `source` | A web address or a few words. An address on this site is not shown |
| `cover.image` | The main photo |
| `cover.plate` | The box around the plate, `[left, top, right, bottom]` in percent of the photo. The site cuts the dish out with it. Without it the whole photo is shown |
| `ingredients` | In order. For headings, use `- name: {...}` with `items:` for every group |
| `steps` | In order, each with at most one `photo` |

Leave out what is not known. Only `origin`, `name` and `date` have to be there.

**Languages.** `name`, `about`, `note` and `text` take `{ en: "...", is: "..." }`.
With only one of them, leave the other out and that one is always shown. The site
has an EN/IS button, starts in English and remembers the choice. The site's own
words, such as "Ingredients", are in English.

**Text** is plain text. Markdown and HTML show up as they are written. Quote every
text the way JSON does (`serde_json::to_string`), which YAML reads the same way.

**Units** are the same words as in HQ, and are listed in `data/units.yaml`: `g`,
`kg`, `ml`, `dl`, `l`, `tsp`, `tbsp`, `piece`, `clove`, `slice`, `bunch`, `can`,
`package`, `pinch`. A new unit in HQ has to be added there first. Notes don't
change with the servings, so keep amounts out of them.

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

The check stops on an unknown unit, a missing name or photo, a photo with a
location, text below the front matter, and links to a recipe that is gone.

**Changed by hand here.** After each push, HQ keeps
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

Names of family members, votes, comments, who cooked what, the meal plan, what
is at home, or any address of HQ. Family notes in a description become public,
so show the whole text before the first time a recipe is sent.

## If HQ stops sending

Take away its deploy key. The recipes stay as they are. Delete the `origin: hq`
line from a recipe to edit it here from then on.

In HQ, keep the id, the plate box and the folder's hash in a table of their own,
and not on the recipe. Then this can be removed from HQ by deleting that table,
the clone and the code that sends.
