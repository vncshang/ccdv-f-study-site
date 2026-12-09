# Tokens and the context window

<!-- exam -->

## What it is

The context window is a fixed token budget covering instructions, tools, history, attachments, and generated output.

## Why it matters

Sizing the complete request helps predict validation errors, cut-off replies, and usage cost.

## How it works

An oversized input is rejected before generation. If generation reaches the window ceiling, the course describes a partial response with model_context_window_exceeded on current models. The separate max_tokens setting caps the size of the reply. Check the stop reason before deciding whether to make the request smaller or allow a longer answer.

## Tiny example

Count a manuscript and the full edit it needs, then send groups of chapters if both will not fit.

## Key rules

**Budget for input and output together. Read the stop reason to diagnose the limit actually reached.**

## Common traps

Increasing max_tokens cannot increase the context window. A fixed characters-to-tokens ratio is an unreliable estimate.

## What would break without this rule?

A request can fit at first, then stop before delivering the full answer.

<!-- plain -->

## What it is

Claude handles pieces of text called tokens. Its working space holds everything it reads plus what it writes.

## Why it matters

If the space is taken up by old material, the new answer can get cut off.

## How it works

Think of a desk shared by the papers you bring and the papers you create. You can also set a page limit for the answer. If the reply cuts off, check whether it hit that page limit or whether the whole desk ran out of space.

## Tiny example

Send two chapters at a time if the whole book and its full edit cannot share the desk.

## Key rules

**Leave room for the answer when deciding how much to send.**

## Common traps

A roomier reply setting cannot make the desk bigger.

## What would break without this rule?

The last chapters may never be edited, or the request may fail before starting.
