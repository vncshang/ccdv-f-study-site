# Memory and safe resumption

<!-- exam -->

## What it is

Memory scope determines what survives a turn, a session, or a worker restart.

## Why it matters

Replay costs grow over time, but missing durable state can cause lost work or duplicate actions.

## How it works

Choose in-context state for short sessions, a targeted summary for continuity, external storage for exact durable facts, and no persistent memory for isolated jobs. Store checkpoints and use an exact session ID when resuming matters.

## Tiny example

Keep a dated preference and record each completed account-opening step outside the conversation.

## Key rules

**Persist only useful facts. Pair checkpointing with idempotency when an external action could already have committed.**

## Common traps

A full transcript creates growing cost and noisy search. Summaries can quietly drop exact records.

## What would break without this rule?

On restart the next worker can use the wrong case history or repeat an action.

## Watch Out — The growing transcript

Replaying all in-context state worked in the prototype. Later turns became more expensive and eventually ran out of room. Choose scope from the expected lifetime.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Durable resume and short, current facts |
| Adds cost or complexity | The store and summary add upkeep; summaries can drop detail |
| Use a different approach | Use no persistent memory for self-contained jobs |

## Decision table

| Scope | What survives | Best fit |
| --- | --- | --- |
| In context | Current conversation | Short one-session work |
| External storage | Exact saved facts and checkpoints | Work resumed across sessions or workers |
| Summarized memory | Details the summary retained | Long conversations that need continuity |
| No persistent state | Nothing from earlier jobs | Independent tasks |

<!-- plain -->

## What it is

Memory is where a helper leaves information for later.

## Why it matters

A wall covered in old notes is harder to use than a few current cards and an exact work ledger.

## How it works

Use the current conversation for a short job. For a later visit, save concise facts or exact records appropriate to the task.

## Tiny example

Put the user's current preference on a dated card and every completed action in a separate checklist.

## Key rules

**Write down facts the next worker needs to pick up safely.**

## Common traps

Saving every word makes it harder to find the useful one later.

## What would break without this rule?

A helper may repeat a payment or reopen the wrong customer's work.

## Watch Out — The growing transcript

The whole diary got carried into every visit until there was no room for today's work. Keep the facts the next visit needs.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Work picked up after a pause |
| Adds cost or complexity | A shared ledger takes upkeep and short notes can omit things |
| Use a different approach | Finish independent errands without carrying notes forward |

## Decision table

| Scope | What survives | Best fit |
| --- | --- | --- |
| In context | Current conversation | Short one-session work |
| External storage | Exact saved facts and checkpoints | Work resumed across sessions or workers |
| Summarized memory | Details the summary retained | Long conversations that need continuity |
| No persistent state | Nothing from earlier jobs | Independent tasks |
