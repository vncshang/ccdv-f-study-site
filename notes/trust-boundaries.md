# Map trust across multiple deployments

<!-- exam -->

## What it is

Every component handoff is a separate trust boundary for data, instructions, and identity.

## Why it matters

An upstream component can fetch untrusted material, but forwarding it must not grant new authority downstream.

## How it works

Map the entry point, agent task, MCP service, and receiving systems. Validate at the seam, use a separate narrow identity for actions, and log the result.

## Tiny example

Treat fetched records passed downstream as data and have the customer-system connector check user authorization itself.

## Key rules

**Record who may act, what data may cross, and where each check is enforced.**

## Common traps

A secure first component cannot compensate for a privileged downstream service trusting input blindly.

## What would break without this rule?

An allowed read can turn into an unauthorized action or cross an approved data boundary.

## Watch Out — The handoff that was missing from the map

Each component was assessed separately. The transfer between them was left unmarked, so receiving code applied the wrong assumptions about the origin of its input.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Coordinating several components with explicit data and authority boundaries |
| Adds cost or complexity | More seams, credentials, monitoring and review |
| Use a different approach | Collapse components when one approved environment can handle the whole job |

## Decision table

| Component | Boundary | Control |
| --- | --- | --- |
| Request entry point | External request enters app | Validate inputs and attach requesting identity |
| Agent task | Fetched content enters another component | Pass only needed data and keep it separate from instructions |
| MCP or other service | App crosses into customer system | Enforce scoped authorization and record the action |

<!-- plain -->

## What it is

Draw who hands what to whom and which keys each person has.

## Why it matters

A trusted courier can carry a letter from an unknown sender. The letter is still just a letter.

## How it works

At each handoff, check the information and the person's right to use it. Give each worker only the keys needed for their part.

## Tiny example

A service reading customer records gets a read pass for the correct account. The next service verifies its own write permission.

## Key rules

**Check the handoff where information or authority moves.**

## Common traps

An approved messenger does not make the words in a package an order.

## What would break without this rule?

A note sent across a boundary can cause a change nobody was allowed to make.

## Watch Out — The handoff that was missing from the map

The map showed each room but skipped a connecting door. Mark the door and check who can carry what through it.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Different helpers working together with clear handoff rules |
| Adds cost or complexity | More doors need checked passes and a record |
| Use a different approach | Keep the work in one approved room if it fits there |

## Decision table

| Component | Boundary | Control |
| --- | --- | --- |
| Request entry point | External request enters app | Validate inputs and attach requesting identity |
| Agent task | Fetched content enters another component | Pass only needed data and keep it separate from instructions |
| MCP or other service | App crosses into customer system | Enforce scoped authorization and record the action |
