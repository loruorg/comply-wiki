---
tool: Excel and Google Sheets
title: Compliance checklists for Excel and Google Sheets
seoTitle: SOC 2, ISO 27001 and GDPR checklists in Excel | comply.wiki
description: "Download the SOC 2, ISO 27001, GDPR, HIPAA or PCI DSS checklist as an Excel or CSV file with status, owner, due date and evidence columns. Free."
lead: Each checklist is a workbook with a column for status, owner, due date and evidence, and a second sheet that counts what is done.
summary: Every checklist as an Excel or CSV file with columns for status, owner, due date and evidence. No sign-up.
order: 3
updated: 2026-12-30
files: spreadsheets
---

## What is in a file

There is one row for each item, with its section, the state it must be in, its clause, an explanation, a link to the page and its ID. Kind is Checklist for standing work and Incident for a step when something went wrong. Status is a list: Not started, In progress, Done, Not applicable. The other empty columns are for the owner, the due date and the evidence.

The Progress sheet counts the items of each section that are done, not applicable and open.

## Google Sheets

Open an empty spreadsheet. Choose File, then Import, then Upload, and drop the Excel file there. The status list, the filter and the Progress sheet come with it.

## Jira, Asana, Notion and other trackers

Import the CSV file. Use Item as the title, Detail as the description, and Section as the group or the epic. A second import makes every item again, so import a file once.

For GitHub, use [the action](/integrations/github-actions), which can also update the issues later.
