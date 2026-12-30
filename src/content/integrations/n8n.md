---
tool: n8n
title: Compliance checklists and dates in n8n
seoTitle: n8n nodes for SOC 2, ISO 27001 and GDPR | comply.wiki
description: "Free n8n nodes that send SOC 2, ISO 27001, GDPR or HIPAA checklist items to Jira, Linear, GitHub or Slack, and warn you before a compliance date."
lead: Two community nodes for n8n. One gets checklists, shared controls and dates. The other starts a workflow before a compliance date.
summary: Community nodes that send checklist items to Jira, Linear, GitHub or a sheet, and start a workflow before a compliance date.
order: 5
updated: 2026-12-30
repo: https://github.com/loruorg/n8n-nodes-complywiki
image:
  src: /integrations/n8n.png
  alt: "A workflow in n8n that reads the SOC 2 checklist from comply.wiki and makes a GitHub issue for each of its 30 items."
  width: 1280
  height: 800
---

## Install

The nodes run on a self-hosted n8n. Get the package from GitHub and build it:

```sh
git clone https://github.com/loruorg/n8n-nodes-complywiki && cd n8n-nodes-complywiki
npm ci && npm run build && npm pack
```

Install it in the folder of n8n's community nodes, then restart n8n:

```sh
npm install --prefix ~/.n8n/nodes --omit=peer ./n8n-nodes-complywiki-1.0.0.tgz
```

In Docker, `~/.n8n` is `/home/node/.n8n` in the container. The nodes need no credential. They are tested with n8n 1.123, 2.50 and 3.7.

## Send a checklist to your tracker

Add the comply.wiki node. Choose the resource Checklist, the operation Get, a framework, and Standing Work under Items. It gives one n8n item for each checklist item, with the state it must be in, its clause, an explanation and a link. Connect it to the node of your tracker.

These workflows are ready to import. In n8n, open the menu of a new workflow, choose Import from URL and paste the address:

- [A GitHub issue for each SOC 2 item](https://raw.githubusercontent.com/loruorg/n8n-nodes-complywiki/main/templates/github-issue-for-each-soc-2-item.json). A later run adds only what is new.
- [A Linear issue for each SOC 2 item](https://raw.githubusercontent.com/loruorg/n8n-nodes-complywiki/main/templates/linear-issue-for-each-soc-2-item.json). A later run adds only what is new.
- [A Jira issue for each SOC 2 item](https://raw.githubusercontent.com/loruorg/n8n-nodes-complywiki/main/templates/jira-issue-for-each-soc-2-item.json). Run it once: a second run makes each issue again.
- [A Slack message before each compliance date](https://raw.githubusercontent.com/loruorg/n8n-nodes-complywiki/main/templates/slack-message-before-each-compliance-date.json).

For another framework, change it in the comply.wiki node.

## Get a warning before a date

Add the comply.wiki Trigger. Choose the frameworks, or none for all of them, and set Days Before, for example `90, 30, 7`. The trigger looks once a day and starts the workflow one time for each date and number. Test the step to see the next date.

## Give it to an AI agent

Connect the comply.wiki node to the Tool input of an AI Agent node. Let the model choose the framework with this expression:

```
{{ $fromAI('framework', 'The framework, such as SOC 2 or GDPR', 'string') }}
```

The nodes read the public files of comply.wiki and send it nothing from your workflow except the name of the framework.
