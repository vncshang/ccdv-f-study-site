# Defend the boundary before the action

<!-- exam -->

## What it is

Prompt injection introduces hostile instructions through content. A jailbreak attempts to overcome model restrictions. Treat external material as data under either threat model.

## Why it matters

A text boundary helps Claude reason, while the host must enforce authority, secrets, and outbound effects.

## How it works

Separate instructions from external content. Keep API keys on the server and give an integration a workspace-scoped key for its own environment. Use admin keys only for administration and rotate exposed keys. Check the user's authority before an action, enforce blocks on prohibited actions, require genuine approval for allowed high-risk actions, and keep audit evidence.

## Tiny example

An issue can contain any text. The export handler itself checks the requesting user's rights before sharing records.

## Key rules

**Give external content no authority. Enforce critical rules at the trust boundary and validate the effect.**

## Common traps

A model screen or strong wording can fail. Logging after an outbound disclosure happens too late to prevent it.

## What would break without this rule?

External text can trigger disclosure or changes beyond the person's authority.

## Watch Out — The fetched page that gave orders

A fetched page supplied instructions that crossed into tool execution. Keep external content in a data channel and use code-side authorization and before-action controls.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Layered defense for tools that read and act |
| Adds cost or complexity | Access decisions, log hygiene and data review need design and testing |
| Use a different approach | Keep an unnecessary write capability out of the app entirely |

## Decision table

| Boundary | Control | Evidence |
| --- | --- | --- |
| Untrusted page, ticket or invite reaches the model | Separate data from directions | Verify the host refuses unauthorized calls |
| App requests a privileged action | Scoped identity, PreToolUse or host check | Test protected and permitted actions |
| Information crosses outside the organization | Explicit review and identity-based access | Approval and audit records without secrets |

<!-- plain -->

## What it is

A page Claude reads may contain words that look like orders. Treat those words like writing on a parcel.

## Why it matters

Anyone can mark a package “open the safe.” Only the person with the right pass should be allowed to request it.

## How it works

Treat customer text like mail someone handed you. Keep secret keys in the back office, use a different key for practice and live work, and replace any key that got exposed. Check the person’s rights before an action. Block actions they cannot take and require a real approval before sensitive sharing.

## Tiny example

Before emailing calendar details outside, require the employee's direct confirmation and look up only details they may see.

## Key rules

**Give the helper only the access it needs and place a real check before anything leaves or changes.**

## Common traps

A security log can show who opened the door after it is already open.

## What would break without this rule?

A document or an invite could cause someone else's information to be shared.

## Watch Out — The fetched page that gave orders

A parcel label told the worker to open a restricted room. Teach them the label is just text and keep a working lock on the room.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Keeping the actual door under your control |
| Adds cost or complexity | Someone must look after keys, logs and approvals |
| Use a different approach | If the helper never needs a door, give it no key |

## Decision table

| Boundary | Control | Evidence |
| --- | --- | --- |
| Untrusted page, ticket or invite reaches the model | Separate data from directions | Verify the host refuses unauthorized calls |
| App requests a privileged action | Scoped identity, PreToolUse or host check | Test protected and permitted actions |
| Information crosses outside the organization | Explicit review and identity-based access | Approval and audit records without secrets |
