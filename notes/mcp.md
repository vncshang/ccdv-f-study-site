# MCP interfaces, transport and scope

<!-- exam -->

## What it is

MCP lets a client discover tools, resources, and prompt templates from a server. Tools act, resources provide readable content, and prompts provide reusable instructions.

## Why it matters

Transport says how the connection is made. Scope says who loads the configuration.

## How it works

Choose stdio for a process launched locally and HTTP for a network-reachable service. The course treats SSE transport as legacy. Use project or managed scope for shared service configuration, and authenticate at the right service boundary.

## Tiny example

Offer handbook sections as resources and payroll calculation as a typed tool. Connect a shared team service over HTTP.

## Key rules

**Choose the interface by what the capability does. Keep secrets separate from configuration and check endpoint support.**

## Common traps

A local stdio process cannot be reached directly by the remote Messages API connector described in Timo practice.

## What would break without this rule?

Users may fail to discover what they need, or an app may try to reach a service it cannot access.

## Watch Out — The secret that traveled with shared configuration

A shared file contained a live key. Separate the credential from the file and revoke and replace the exposed key.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A capability reused by several compatible clients |
| Adds cost or complexity | Networking, authentication, tool discovery and configuration ownership |
| Use a different approach | Use a directly defined tool for a small app with bespoke logic |

## Decision table

| Setting | Transport | Typical scope and secret handling |
| --- | --- | --- |
| Personal local process | stdio | Local, inject secrets at run time |
| Team network service | HTTP | Project .mcp.json, OAuth or injected secret |
| Organization deployment | HTTP | Administrator-managed configuration and credentials |

<!-- plain -->

## What it is

MCP is a shared way for programs to connect a shelf of tools, pages, and instruction cards.

## Why it matters

A button that does work and a page someone wants to browse belong in different places on the shelf.

## How it works

Use a direct connection for a helper on the same computer. Use a network address for a shared service. Decide who should get the connection setup.

## Tiny example

Make staff handbook pages browsable and put a calculator behind a labeled button.

## Key rules

**Pick the connection based on where the helper is, and share setup only with the people who need it.**

## Common traps

A service you can open locally may be invisible to a remote provider.

## What would break without this rule?

The tool can be missing in a teammate's session or fail to respond at all.

## Watch Out — The secret that traveled with shared configuration

A key was taped to the team's shared instructions. Cancel that key and give workers access through a separate approved channel.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | One tool shelf many people can connect to |
| Adds cost or complexity | The shelf needs a working connection and clear rules for access |
| Use a different approach | Give one small app its own button if nobody else needs the shelf |

## Decision table

| Setting | Transport | Typical scope and secret handling |
| --- | --- | --- |
| Personal local process | stdio | Local, inject secrets at run time |
| Team network service | HTTP | Project .mcp.json, OAuth or injected secret |
| Organization deployment | HTTP | Administrator-managed configuration and credentials |
