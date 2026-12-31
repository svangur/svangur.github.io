# Svangur

Raggi's recipe site. README.md is the manual: read it before changing anything.

## Rules

- **Static only.** Hugo makes the files, everything else runs in the browser.
- **Self-contained.** No theme, no CDNs, no outside fonts or scripts.
- **Unlisted.** noindex everywhere, robots.txt denies all, no feed or sitemap.
- **A push to `main` publishes the site.** Ask Raggi first, every time.
- **Never invent recipe facts.** Leave out times, servings, amounts and steps
  that are not known. The pages handle missing parts.
- **No personal notes.** Nothing about who ate, liked or disliked something, no
  initials, no diary lines. Real cooking tips are fine.
- **`origin: hq` recipes belong to HQ.** Don't edit them here. The format is in
  docs/hq-recipes.md, and HQ is built to match it: don't change it on its own.
- **Less is more.** One front page to browse from and one `tags` field.
- Colours are Ayu Light and Ayu Mirage with the amber accent.

## Good to know

- Build errors for bad links, missing photos, unknown headings and wrong meal
  plan names are on purpose.
- Check phone width (390 px) and desktop, in both light and dark.
- Test the weekly plan with `hugo -F --clock 2026-08-04T10:00:00Z`.
