---
tool: GitHub issues
title: Compliance checklists as GitHub issues
seoTitle: SOC 2 and ISO 27001 as GitHub issues | comply.wiki
description: "A free GitHub Action that opens the SOC 2, ISO 27001, GDPR, HIPAA or PCI DSS checklist as issues in your repository and keeps them current."
lead: A GitHub Action opens an issue for each part of a checklist, with a task for each item. A weekly run adds what changes.
summary: A GitHub Action that opens a checklist as issues and sub-issues in your repository, and adds what changes each week.
order: 2
updated: 2026-12-30
repo: https://github.com/loruorg/comply-wiki-action
image:
  src: /integrations/github-actions.png
  alt: "A GitHub issue with the access control part of the SOC 2 checklist: each task has its required state, its clause and an explanation."
  width: 1240
  height: 690
---

## Set it up

Add this file to your repository as `.github/workflows/compliance.yml`, with the frameworks that you need:

```yaml
name: Compliance
on:
  workflow_dispatch:
  schedule:
    - cron: "0 7 * * 1"
permissions:
  issues: write
concurrency: compliance
jobs:
  checklists:
    runs-on: ubuntu-latest
    steps:
      - uses: loruorg/comply-wiki-action@v1
        with:
          frameworks: soc-2, gdpr
```

Then open Actions, choose Compliance, and choose Run workflow. [The example repository](https://github.com/loruorg/comply-wiki-action-example/issues) shows the result for SOC 2, GDPR and DORA.

The names of the frameworks are `soc-2`, `iso-27001`, `iso-27701`, `hitrust`, `fedramp`, `gdpr`, `ccpa`, `hipaa`, `pci-dss`, `eu-ai-act`, `dora` and `nist-csf`.

## What you get

Each framework gets one issue with its cost and time. Under it is a sub-issue for each section of the checklist, with a task for each item: the state it must be in, its clause and a short explanation. Assign the sub-issues, put them on a project board, or link the pull request that closes one.

Sixty days before a date of one of your frameworks, such as a new rule that starts to apply, the action opens an issue for it.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `issue-per` | `section` | `item` opens one issue for each checklist item, so each can have its own assignee |
| `incidents` | `false` | `true` adds the steps for when something goes wrong, such as a breach |
| `remind-days` | `60` | How many days before a date the issue opens. `0` opens none |
| `labels` | `compliance` | The labels. The action finds its issues by the first one, so leave it on them |
| `dry-run` | `false` | `true` lists what would change and changes nothing |

## What a later run changes

It adds new items to the task list, with a comment that names them, and opens the issue again when it was closed as completed. It changes the text of an item only when nobody edited that line. Ticks, edits and notes stay, and it deletes and closes nothing.

The action runs in your own GitHub account and sends comply.wiki nothing about your repository.
