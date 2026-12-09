# Pick tiers using release thresholds

<!-- exam -->

## What it is

Choose a capable default and route by explicit job signals when quality or latency requirements differ.

## Why it matters

The cheapest model is useful only where it clears requirements, and the strongest can miss timing targets.

## How it works

Evaluate the actual tasks with quality, cost, and latency thresholds. Measure first response and completion separately where required. Keep a fallback for cases the fast path cannot meet.

## Tiny example

Route routine calls to a fast tier and transfer complaints when completing the reply quickly is a hard requirement.

## Key rules

**Choose the simplest tier that meets all hard constraints for that work.**

## Common traps

A single average can hide slow cases. Streaming can improve the first word while the total reply still takes too long.

## What would break without this rule?

A seemingly efficient upgrade can violate a deadline or miss important items.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Measured differences between easy and hard work |
| Adds cost or complexity | A routing rule needs tests and change control |
| Use a different approach | Use one tier when it clears all constraints and the split adds no benefit |

<!-- plain -->

## What it is

Choose the helper who can do a particular job well within its time limit.

## Why it matters

The fastest clerk can handle ordinary forms. The hardest complaints may still need an experienced person.

## How it works

Measure how long the job takes all the way through and whether it finishes correctly. Use known task types to decide who gets which.

## Tiny example

Give opening-hours questions to the quick desk and transfer complicated complaints as allowed.

## Key rules

**Meet every required target before optimizing a preference.**

## Common traps

Starting to speak quickly is different from finishing quickly.

## What would break without this rule?

A caller may still be waiting when the service promised to finish.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A fast desk and a specialist desk for different calls |
| Adds cost or complexity | People must keep the sorting rule current |
| Use a different approach | Use one desk if it does all the work well within the limits |
