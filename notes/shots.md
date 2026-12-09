# Zero-shot, one-shot and few-shot

<!-- exam -->

## What it is

Zero-shot uses instructions alone, one-shot adds one input/output pair, and few-shot adds several.

## Why it matters

Examples communicate format and boundary behavior in fewer words than an expanding rule list can.

## How it works

Start with the smallest effective prompt. Add representative examples, especially exceptions, and measure the gain against repeated token cost.

## Tiny example

Show the exact reply to an unlisted fee alongside a listed fee example.

## Key rules

**Let each example teach a needed behavior. Include exceptions and different answer lengths if the task requires them.**

## Common traps

Examples that are all short can teach Claude to stop early on complex requests.

## What would break without this rule?

The model may reproduce the wrong pattern even when the written rule is clear.

<!-- plain -->

## What it is

A prompt is the request. You can give it alone, with one worked example, or with several.

## Why it matters

A sample filled-in form teaches exactly what a completed form looks like.

## How it works

Give an example for the easy case and another for the tricky case when the difference matters.

## Tiny example

Show how to answer a question about an absent fee as well as a fee on the price sheet.

## Key rules

**Use a few examples that teach distinct cases.**

## Common traps

A pile of tiny examples can teach tiny answers for big questions.

## What would break without this rule?

The helper may confidently copy a pattern you never meant to make universal.
