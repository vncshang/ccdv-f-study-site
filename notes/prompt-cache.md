# Prompt caching and exact prefix reuse

<!-- exam -->

## What it is

Prompt caching reuses processing for the same request prefix up through a cache breakpoint. Tools, system, and messages are ordered parts of the prefix.

## Why it matters

Stable repeats can cost less. Cached inputs still occupy context, and writes and reads have different prices.

## How it works

Keep stable material first. Use one breakpoint when there is one shared opening, layered breakpoints when different parts stay useful on different schedules, or an advancing breakpoint when a conversation grows and its earlier messages still match. Verify thresholds and track cache reads as well as writes. The course describes a five-minute default lifetime refreshed on a hit and a higher-cost one-hour option.

## Tiny example

Set a breakpoint after the shared instructions, then a second after a customer policy that changes less often than their questions. This lets the common opening and each policy be reused on its own schedule.

## Key rules

**Keep the prefix exactly identical and test real cache reads within its lifetime.**

## Common traps

A longer TTL cannot fix a prefix that changes. The attached course modules differ in their treatment of automatic caching.

## What would break without this rule?

You may pay to write different entries on most requests with almost no reads.

## Decision table

| Check | Why it matters |
| --- | --- |
| Same tool definitions and order, instructions, and earlier blocks | Exact prefix matching requires stable input |
| Breakpoint on last shared block | Changing content after it can vary |
| Repeat within TTL and meet the model's minimum prefix length | Timing and eligibility affect cache reads |
| Observe cache writes and reads | Measure real benefit and verify version-specific settings |

<!-- plain -->

## What it is

Save work on the part of each request you send again, like copying a common cover sheet once.

## Why it matters

That can save effort when many requests share the same opening pages.

## How it works

Keep the common manual on top and add new questions afterward. Use one marker for one shared opening, two markers if a customer’s policy changes on a different schedule, or move a marker forward as a conversation grows while its earlier pages stay the same. Reuse the saved opening before it expires.

## Tiny example

Mark the last page of the shared manual, then mark the end of the customer’s policy. A new question goes after both marks, so the shared pages can be reused even when the policy changes.

## Key rules

**Make the opening identical each time and check whether it was actually reused.**

## Common traps

Saving for longer does little if every opening includes a different note.

## What would break without this rule?

The app keeps making new copies instead of using the old one.

## Decision table

| Check | Why it matters |
| --- | --- |
| Same tool definitions and order, instructions, and earlier blocks | Exact prefix matching requires stable input |
| Breakpoint on last shared block | Changing content after it can vary |
| Repeat within TTL and meet the model's minimum prefix length | Timing and eligibility affect cache reads |
| Observe cache writes and reads | Measure real benefit and verify version-specific settings |
