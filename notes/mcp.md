# MCP interfaces, transport and scope

<!-- exam -->

## What it is

MCP lets a client discover tools, resources, and prompt templates from a server. Tools act, resources provide readable content, and prompts provide reusable instructions.

## Why it matters

Transport says how the connection is made. Scope says who loads the configuration.

## How it works

Define what the MCP server exposes, then connect a real client and check that it discovers the right tools, resources, or prompts. Test a normal call, an invalid input, and a caller who lacks access. Choose stdio for a locally launched process and HTTP for a network-reachable service. The course treats the older HTTP+SSE transport as legacy. Use project or managed scope for shared service configuration and enforce authorization in the server against the actual caller.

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

## Choose the capability

| Choose | When it fits |
| --- | --- |
| Built-in tool | The platform already supports the capability and its access and execution model fit the task. |
| Custom tool | The application owns specialized business logic or must enforce authorization at the action. |
| Skill | Claude needs reusable task instructions loaded on demand. |
| MCP | A server offers a capability that compatible clients can discover and use. |

<!-- plain -->

## What it is

MCP is a shared way for programs to connect a shelf of tools, pages, and instruction cards.

## Why it matters

A button that does work and a page someone wants to browse belong in different places on the shelf.

## How it works

Connect one real app to the shelf and check that it finds the buttons and reading material you meant to share. Try a normal request, an incomplete form, and a visitor who should be turned away. Use a direct connection for a helper on the same computer and a network address for a shared service. Decide who gets the connection setup, then check each person's access when they ask for something.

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

## Choose the capability

| Choose | When it fits |
| --- | --- |
| Built-in tool | The service already offers the action and can carry it out under the right rules. |
| Custom tool | Your app must do something specific, such as checking who can approve a refund. |
| Skill | Claude needs a reusable recipe for a job. |
| MCP | Several compatible apps need to find the same shared tools or reading material. |
