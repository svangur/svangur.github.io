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
  credit: [matvaretabellen, open_food_facts]
tags: [baking]
source: "https://example.org/pancakes"
cover:
  image: pancakes.jpg
ingredients:
  - amount: 2.5
    unit: dl
    name: { en: "Flour", is: "Hveiti" }
  - amount: 1
    unit: piece
    name: { en: "Egg", is: "Egg" }
    note: { en: "a big one", is: "stórt" }
  - amount: 1
    unit: tbsp
    name: { en: "Oat milk", is: "Haframjólk" }
    product: "Oatly Barista"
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
| `nutrition` | For one serving, whole numbers. Only when HQ has everything it needs to work them out. `credit` says where the numbers are from, see [Nutrition](#nutrition) |
| `tags` | The English names, lowercase, with hyphens for spaces. Tags without an English name are left out. These also fill the mood buttons on the front page: `pasta`, `chicken`, `beef`, `fish`, `soup`, `handheld`, `sides`, `baking` |
| `source` | A web address, starting with `http://` or `https://`. Anything else stays in HQ, because it can hold a person's name. An address on this site is not shown |
| `cover.image` | The main photo |
| `ingredients` | In order. For headings, use `- name: {...}` with `items:` for every group |
| `steps` | In order, each with at most one `photo` |

`product` on an ingredient is for a line that asks for a certain product. `name` is
still the ingredient, "Ketchup", and `product` is the name on the shelf, "Heinz Zero
Sugar", as it is and in one language. Leave out shops, prices and barcodes.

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
Each ingredient and step can be JSON on one line. It means the same as the longer
form above.

**Units** are the same words as in HQ, and are listed in `data/units.yaml`: `g`,
`kg`, `ml`, `dl`, `l`, `tsp`, `tbsp`, `piece`, `clove`, `slice`, `bunch`, `can`,
`package`, `pinch`. A new unit in HQ has to be added there first. The note
on an ingredient doesn't change with the servings.

## Nutrition

Only the sums for one serving are sent, never the numbers behind them.

`credit` lists where the numbers that were counted come from. The page shows the
wording and the links from `data/credits.yaml`:

- `matvaretabellen` when an ingredient has the food table's own numbers. The
  licence is CC BY 4.0. Change the year in `data/credits.yaml` with a new table.
- `open_food_facts` when a product with a barcode was counted. The licence is
  ODbL 1.0, and a page like this has to say where the numbers are from and link to
  both (4.3). Sums for a serving are a "produced work", or too little to count
  (4.5b and 6.2), so nothing has to be shared.
- Nothing for numbers that were typed in from a label.

That stops being true if a list of products with their numbers for 100 g is
published, or put in this repository. Then the list itself has to be shared under
ODbL (4.2, 4.4 and 4.6). So never send those numbers. Don't send photos from Open
Food Facts either, they have a licence of their own (CC BY-SA).

This is our reading of the licence, not a lawyer's.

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

**The button** is about the version that is open. Each version is compared on its
own.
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

## The cut-out plate

HQ sends the whole photo and nothing about where the plate is. The site keeps that
itself, in `data/plates.yaml` by id, which HQ never writes.

- **A new recipe** shows its whole photo, with rounded corners, until someone adds a
  box here. It is a small change in this repository: add the id and the box, build
  once, copy in the `photo` line that the warning gives, and publish.
- **A recipe that HQ takes over** keeps its box, because the id is the same. The
  photo may be made smaller or saved again on the way.
- **A new or cropped main photo** in HQ makes the site leave the old box out and
  show the whole photo, until someone draws a new box. The build only warns.
- **A removed recipe** can leave its box behind. It does no harm, and it is there if
  the recipe comes back with the same photo.
- **A version** has its own id, so it needs a box of its own.

## Sending

HQ keeps its own clone, used for nothing else, and its own deploy key with write
access to this repository only. Then the key can be taken away without touching
anything else. Nothing is sent on a schedule.

1. `git fetch`, then `git reset --hard origin/main`. Never merge: the history
   here may be rewritten.
2. Compare, see [Staying in sync](#staying-in-sync).
3. Empty the folder and write all of it again, photos too.
4. One commit with everything in it, and push to `main`. Never force it. If the push
   is refused, don't try again by itself: show the preview again, and start from 1
   when the person presses once more.
5. Keep the id of the commit, and see if the site was built.

**What HQ has to make sure of itself.** Everything is public the moment it is
pushed, before the site's build has looked at it. So these can't be left to the
build:

- no names, notes or comments, see [Never send](#never-send)
- no metadata in the photos

**What the build checks.** It stops on a field that is not in this guide, an
unknown unit or credit, a badly written tag, a source that is not a web address, a
missing name or photo, a version of a version, a
photo with a location, text below the front matter, and links to a recipe that is
gone.

**If the build stops,** the site stays as it was, with the old recipes. But the
bad file is in the repository, so nothing else is published either until it is
fixed. Nobody sees that on the site, so HQ has to say it. This needs no key:

`GET https://api.github.com/repos/svangur/svangur.github.io/actions/runs?head_sha=<commit>`

| `status` and `conclusion` | Show |
|---|---|
| No run yet, or not `completed` | On its way to svangur |
| `success` | On svangur |
| `failure` | Svangur could not use this recipe. The site is unchanged. Link to `html_url`, where the reason is at the top |
| `cancelled` | A newer one took over. Look at the newest run on `main` |

Ask about once a minute, for ten minutes at most: 60 questions an hour are
allowed. If there is still no run, publishing may be switched off, which GitHub
does after 60 quiet days. After a failure, offer to undo it with `git revert` of
that commit, so that the rest can be published again.

## Staying in sync

It goes one way, from HQ to here, and only when someone presses the button.

For each recipe HQ keeps three things: the id, the first date, and the last commit
it sent. To see where a recipe stands, write its folder somewhere else with the
same code that sends it, and compare that with `content/recipes/<id>` on
`origin/main` in the clone:

| | The button |
|---|---|
| Never sent, or removed | Add to svangur |
| The same | Nothing to do, only a link to the page |
| Different | Update on svangur |

This works without internet, from the last fetch. Don't go by the time the recipe
was last saved: a renamed ingredient changes what is sent without the recipe being
saved, and a vote changes nothing here.

The same recipe has to give the same files every time. So the fields have a fixed
order, `date` is the first one, and cleaning a photo has to give the same bytes
every time. HQ cleans them at each send. If the code or library that does it
changes, every recipe with a photo can show as different once, though nobody
changed it.

**Changed by hand here.** Look when sending, after the fetch, if the files are
different:

1. `git merge-base --is-ancestor <last commit> origin/main`. If this fails, the
   history was rewritten or the repository made again, and HQ can't tell who
   changed what. Ask before replacing.
2. `git diff --quiet <last commit> origin/main -- content/recipes/<id>`. If this
   finds something, the recipe was changed here. Ask before replacing.

After sending, the new commit is kept, so it is asked only once. If a recipe is
the same on both sides after a rewrite, nothing has to be asked or sent.

If a recipe is archived in HQ, it stays here until someone also removes it from
svangur, so ask then.

**Taking over a recipe that is already here.** Same id, so the address and links
keep working. Copy `date` from the old file. The cut-out plate stays by itself, see
[The cut-out plate](#the-cut-out-plate). The old text is replaced, so `## Tips` and
`mealprep` go away unless they are in HQ.

**Removing.** First look in the clone for `/recipes/<id>"` in the other recipes,
and for the id in `data/mealplan.yaml`. If it is there, say where and stop: the
build would fail and the recipe would stay on the site. Otherwise delete the
folder, commit and push. The recipe stays in the git history. If it is sent again
later, use the same id.

## Never send

Names or initials of family members, votes, comments, descriptions, notes, who
cooked what, the meal plan, what is at home, or any address of HQ. The check can't
read what a step or an ingredient note says, and it comes too late, so show the
whole text before every send.

## If HQ stops sending

Take away its deploy key. The recipes stay as they are. Delete the `origin: hq`
line from a recipe to edit it here from then on.

In HQ, keep the id, the first date and the last commit in a table of their own,
and not on the recipe. Then this can be removed from HQ by deleting that table,
the clone and the code that sends.