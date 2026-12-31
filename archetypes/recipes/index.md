---
title: "{{ replace .File.ContentBaseName "-" " " | humanize }}"
date: {{ .Date | time.Format "2006-01-02" }}
draft: true
description: ""   # one short line under the title
summary: ""       # usually the same line
# prepTime: 15    # minutes. Leave out what you do not know.
# cookTime: 30
# servings: 4
# nutrition:      # for one serving
#   calories: 350
#   protein: 20
tags: [dinner]    # also: pasta, chicken, beef, pork, fish, soup, handheld, sides, baking
# source: "https://..."
# cover:
#   image: {{ .File.ContentBaseName }}.jpg
#   alt: ""
#   plate: [10, 20, 90, 95]   # box around the plate: left, top, right, bottom in percent
ingredients:      # amount first, note in brackets
  - "500 g something (a note)"
---

## Instructions

1. First step.

## Tips

- A cooking tip, not a personal note.
