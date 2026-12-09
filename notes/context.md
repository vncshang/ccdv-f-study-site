# Context management and compaction

<!-- exam -->

## What it is

Context engineering selects the information that reaches each request and keeps it within budget.

## Why it matters

Growing raw results raise token use and degrade continuity. Caching can lower price while the same context still occupies space.

## How it works

Prune dead ends, compact with instructions for exact decisions and sources, clear between unrelated cases, and pass scoped context to subagents. Store exact facts outside the summary.

## Tiny example

Carry cited document IDs, the decision made, and unresolved approvals after compaction.

## Key rules

**Measure usage on production-sized tools and preserve the minimum required continuity.**

## Common traps

A summary added alongside retained raw results increases the request.

## What would break without this rule?

A session can hit the ceiling or carry one customer's information into another case.

## Watch Out — The tool results nobody measured

Tests used small responses. Production tool results kept accumulating until long cases hit the context limit. Shape results and measure usage with representative requests.

## Decision table

| Approach | When it fits | What to preserve or check |
| --- | --- | --- |
| Prune | A dead end can be dropped | Useful work after the rewind point |
| Compact | One task must carry on within budget | Decisions, source IDs, exact open actions |
| Clear | An unrelated case starts | Shared directions and fresh case details |
| Delegate | Independent subproblems can be handed off | Relevant local inputs and shared constraints |

<!-- plain -->

## What it is

Keep only useful papers on the desk that Claude reads for a job.

## Why it matters

A crowded desk makes the important sheet hard to find and eventually runs out of room.

## How it works

Throw away dead-end notes, make a handover list, start a fresh folder for an unrelated case, and record exact facts on a separate ledger.

## Tiny example

Write down the three documents used, the decision, and the answer still awaited.

## Key rules

**Keep enough to continue and give unrelated cases separate folders.**

## Common traps

A new summary takes up extra room when the old pile stays underneath it.

## What would break without this rule?

You may run out of space or mix details from different customers.

## Watch Out — The tool results nobody measured

The trial desk held a few sheets. Real files filled it. Test with the pile people actually bring.

## Decision table

| Approach | When it fits | What to preserve or check |
| --- | --- | --- |
| Prune | A dead end can be dropped | Useful work after the rewind point |
| Compact | One task must carry on within budget | Decisions, source IDs, exact open actions |
| Clear | An unrelated case starts | Shared directions and fresh case details |
| Delegate | Independent subproblems can be handed off | Relevant local inputs and shared constraints |
