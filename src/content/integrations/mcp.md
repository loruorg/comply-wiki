---
tool: Claude, ChatGPT, Cursor and VS Code
title: Compliance checklists in your AI assistant
seoTitle: "Compliance MCP server: SOC 2, ISO 27001, GDPR | comply.wiki"
description: "Connect Claude, ChatGPT, Cursor, VS Code or Codex to the SOC 2, ISO 27001, GDPR and HIPAA checklists with a free MCP server. No key, no account."
lead: Your assistant reads the checklists, the clauses and the dates from comply.wiki, so it can check your code and your policies against them.
summary: An MCP server that gives your AI assistant every checklist, clause and date. Ask it what applies to you, or let it check a repository.
order: 1
updated: 2026-12-30
repo: https://github.com/loruorg/comply-wiki-agent-plugin
---

The address of the MCP server is `https://comply.wiki/mcp`. It needs no key and can only read.

## Connect it

### Claude

Open Customize, then Connectors. Choose Add, then Add custom connector. Paste `https://comply.wiki/mcp`. On a Team or Enterprise plan, an owner adds it in the organization settings.

### Claude Code

```sh
claude mcp add --transport http comply-wiki https://comply.wiki/mcp
```

Or install the plugin. It has the server and a skill that checks a repository against a checklist:

```sh
claude plugin marketplace add loruorg/comply-wiki-agent-plugin
claude plugin install comply-wiki@comply-wiki
```

### ChatGPT

On the web, open Plugins, choose the plus button, then Add custom MCP server. Paste `https://comply.wiki/mcp` and choose No authentication.

### Codex

```sh
codex mcp add comply-wiki --url https://comply.wiki/mcp
```

The plugin with the skill:

```sh
codex plugin marketplace add loruorg/comply-wiki-agent-plugin
codex plugin add comply-wiki@comply-wiki
```

### Cursor

Put this in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "comply-wiki": { "url": "https://comply.wiki/mcp" }
  }
}
```

### VS Code

Put this in `.vscode/mcp.json`:

```json
{
  "servers": {
    "comply-wiki": { "type": "http", "url": "https://comply.wiki/mcp" }
  }
}
```

## What to ask

- We sell to US hospitals and take card payments. Which frameworks apply to us?
- Check this repository against the access control section of SOC 2. For each item, say what is done, where the evidence is and what is missing.
- We have SOC 2. What work is left for ISO 27001?
- What does HIPAA ask for when a laptop with patient data is stolen?
- Which compliance dates come in the next 12 months?

## The tools

| Tool | What it gives |
| --- | --- |
| `find_frameworks` | The frameworks that apply, from facts about the company |
| `list_frameworks` | Every framework with the condition that says when it applies |
| `get_framework` | Cost, time, dates, scope and primary sources of one framework |
| `get_checklist` | The checklist of one framework, or its steps for an incident |
| `search_items` | Items about a topic or a clause, in every checklist |
| `shared_controls` | Controls that several frameworks share, with the clause of each |
| `upcoming_dates` | Coming dates, soonest first |

comply.wiki covers 12 frameworks. Other laws, such as the privacy and health laws of US states, are not in it.

## Without a client

The transport is Streamable HTTP. A tool call is one request, with no session:

```sh
curl https://comply.wiki/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_checklist","arguments":{"framework":"soc-2"}}}'
```

A client of protocol version 2026-07-28 also sends its version in the headers and in `_meta`:

```sh
curl https://comply.wiki/mcp \
  -H 'content-type: application/json' \
  -H 'mcp-protocol-version: 2026-07-28' \
  -H 'mcp-method: tools/call' \
  -H 'mcp-name: get_checklist' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_checklist","arguments":{"framework":"soc-2"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}'
```

The versions 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05 start with `initialize`. The same data is in [JSON files](/api/frameworks.json).

## Your data

The server gets what your assistant sends with a tool call, such as the name of a framework or a search word, and does not store it. Your code and your policies stay with your assistant.

An assistant can read a repository, but not see how your company works. Treat its answer as a first pass. It does not replace the auditor or the lawyer.
