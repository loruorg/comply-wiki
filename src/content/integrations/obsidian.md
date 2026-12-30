---
tool: Obsidian
title: Compliance checklists in Obsidian
seoTitle: SOC 2 and ISO 27001 checklists in Obsidian | comply.wiki
description: "A free Obsidian plugin that puts the SOC 2, ISO 27001, GDPR or HIPAA checklist in a note as tasks, keeps the text current and shows your progress."
lead: A plugin puts a checklist in a note as tasks. Later it brings in what changed and keeps your ticks and your own notes.
summary: A plugin that puts a checklist in a note as tasks, updates the text later, and counts what is done in your vault.
order: 7
updated: 2026-12-30
repo: https://github.com/loruorg/comply-wiki-obsidian
image:
  src: /integrations/obsidian.png
  alt: "A note in Obsidian with the SOC 2 checklist as tasks, and a block that counts the done items of each section."
  width: 1280
  height: 800
---

## Install

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/loruorg/comply-wiki-obsidian/releases/latest) into the folder `.obsidian/plugins/comply-wiki` of your vault.
2. Open Settings, then Community plugins, and turn on comply.wiki. It needs Obsidian 1.13 or later.

## Put a checklist in a note

Open the command palette, run "comply.wiki: Insert a checklist" and choose a framework. Each section is a heading, and each item is a task with the state it must be in, its clause and a link. The note is plain Markdown, so you can read it without the plugin, and the Tasks plugin can use the items.

Tick an item when it is done. Write `[-]` for an item that does not apply to you.

## Update it later

Run "comply.wiki: Update the checklists in this note". The plugin adds new items and changes text that the site changed. It keeps your ticks, your dates and tags, and the lines that you wrote. When you rewrote an item, your words stay and the new text goes under them. An item that you deleted comes back. One undo takes the update back.

## See your progress

Add this block to a note, with the frameworks that you work on:

````markdown
```comply
soc-2
gdpr
```
````

It counts the done items of each section in your whole vault. Add the line `scope: note` to count only the note that it is in.

"comply.wiki: Insert dates ahead" adds a list of the coming dates of your frameworks.

The plugin reads the public files of comply.wiki and sends nothing from your vault.
