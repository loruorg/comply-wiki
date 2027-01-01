---
tool: CISO Assistant
title: Compliance checklists for CISO Assistant
seoTitle: SOC 2 library for CISO Assistant, free | comply.wiki
description: "Free CISO Assistant libraries with the SOC 2, ISO 27001, GDPR and HIPAA work lists for a small SaaS company, and mappings between the frameworks."
lead: CISO Assistant is an open source GRC platform and has the official text of many frameworks. These libraries add the work list for a small SaaS company, one for each of our frameworks.
summary: Libraries for the open source GRC platform, with a work list for each framework and mappings between them.
order: 6
updated: 2027-01-01
repo: https://github.com/loruorg/comply-wiki-ciso-assistant
image:
  src: /integrations/ciso-assistant.png
  alt: "An audit in CISO Assistant with the SOC 2 checklist of comply.wiki."
  width: 1280
  height: 900
---

## Load a checklist

1. Download the library that you need, for example [comply-wiki-soc-2.yaml](https://github.com/loruorg/comply-wiki-ciso-assistant/releases/latest/download/comply-wiki-soc-2.yaml). [The release](https://github.com/loruorg/comply-wiki-ciso-assistant/releases/latest) has one file for each framework.
2. As an administrator, open Catalog, then Libraries. Choose the button with the plus sign and upload the file.
3. Open Compliance, then Audits, and add an audit. Choose the framework, for example "SOC 2 checklist for SaaS".

Each item is a requirement that you can assess, with the state it must be in, its clause, an explanation and a link. An item without a clause says that it is advice. The audit starts with the standing work. The steps for an incident, a failed audit or a significant change are in their own group, "Incidents and changes".

## Use one audit for the next framework

Upload the checklist of the second framework and [the crosswalk](https://github.com/loruorg/comply-wiki-ciso-assistant/releases/latest/download/comply-wiki-crosswalk.yaml). In the first audit, choose Apply mapping, then Map to a framework, the second checklist and your domain.

The new audit gets the applied controls of the shared items, and at most the result "Partially compliant". The clauses of two frameworks overlap but are not equal, so check each item again.

## Update a library

A new release comes when the text on comply.wiki changes. Upload the newer file, filter the libraries by "Update available" and choose the green arrow. Your answers stay. CISO Assistant deletes the answers of an item that the new version no longer has, and the release notes name those items.

The libraries are tested with CISO Assistant 4.5.
