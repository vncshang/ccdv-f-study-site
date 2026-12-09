# Client tools and the tool-use loop

<!-- exam -->

## What it is

Claude selects a client tool and returns its name, ID, and arguments. The host validates and executes it.

## Why it matters

The host owns permissions, correctness of results, and continuation. Provider-run server tools have a different execution boundary.

## How it works

Keep the full assistant content. In the immediately following user turn, give every tool_use a tool_result with the exact matching tool_use_id. Independent calls may run in parallel, while dependent ones need ordering.

## Tiny example

Describe that order_id takes an order identifier and show a valid example. Ask for it if it is missing. Return a structured error naming the expected format when a lookup receives the wrong value.

## Key rules

**Give each tool a specific description and a small schema. Return all matching results together and include only fields the model can act on. When a call fails, signal is_error and explain what input or condition will allow recovery.**

## Common traps

Similar tools and shared string types can let Claude choose the wrong action despite valid input shape.

## What would break without this rule?

A missing or mismatched result fails the next request and an ambiguous tool may perform the wrong work.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Specific tool names and distinct descriptions |
| Adds cost or complexity | A broad tool list makes selection and testing harder |
| Use a different approach | Combine tools with near-identical roles behind one explicit choice when appropriate |

## Decision table

| Message block | Purpose | Handling |
| --- | --- | --- |
| text | Readable words from Claude | Keep with the assistant turn |
| tool_use | Client action request | Check inputs and permissions before executing |
| tool_result | Answer to an action request | Place in the next user turn with the matching ID |
| thinking | Signed working block when returned | Replay unchanged when required |

<!-- plain -->

## What it is

Claude can ask the app to do a lookup, like handing over a numbered ticket.

## Why it matters

The app is responsible for checking the request and bringing the right receipt back.

## How it works

Keep the full request. Answer every ticket with its number before asking Claude to continue. Lookups can run together when neither needs the other.

## Tiny example

Print “Order number, such as A403” on the lookup slip. If someone writes a name in the box, ask for the actual number so staff can look up the right order.

## Key rules

**Give each button a clear purpose and ask for just the information it needs. Attach each receipt to its request. A useful error receipt says what was missing and how the next request can succeed.**

## Common traps

Two buttons named “get” and “fetch” give a poor clue about which one to press.

## What would break without this rule?

A missing receipt leaves the work unable to continue.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A useful action with a clearly labeled button |
| Adds cost or complexity | A bigger row of similar buttons is harder to use |
| Use a different approach | Give closely related actions one labeled control with a clear choice |

## Decision table

| Message block | Purpose | Handling |
| --- | --- | --- |
| text | Readable words from Claude | Keep with the assistant turn |
| tool_use | Client action request | Check inputs and permissions before executing |
| tool_result | Answer to an action request | Place in the next user turn with the matching ID |
| thinking | Signed working block when returned | Replay unchanged when required |
