# Prompt caching and exact prefix reuse

<!-- exam -->

## What it is

Prompt caching reuses processing for the same request prefix up through a cache breakpoint. Tools, system, and messages are ordered parts of the prefix.

## Why it matters

Stable repeats can cost less. Cached inputs still occupy context, and writes and reads have different prices.

## How it works

Keep frequent, stable content first and changing content later. Verify thresholds, usage, and current modes. The course describes a five-minute default lifetime refreshed on a hit, and a higher-cost one-hour option.

## Tiny example

Set an explicit breakpoint after a shared manual before each new customer question.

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

Keep the common manual on top. Add each customer's new question afterward. Reuse the saved opening before it expires.

## Tiny example

Mark the last page of the shared manual as the end of what can be reused.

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
