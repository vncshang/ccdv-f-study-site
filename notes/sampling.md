# Why the same request can vary

<!-- exam -->

## What it is

Sampling selects the next token from possible continuations, making generation non-deterministic.

## Why it matters

Repeat runs reveal intermittent failures and help distinguish variation from a changed model or request.

## How it works

Use code to check exact conditions, such as required fields. Use meaning-based grading where correct wording can vary. Check model support before using sampling settings.

## Tiny example

Repeat a borderline sentiment-label case and tally agreement.

## Key rules

**Measure the property that matters over several trials. A low temperature does not guarantee identical output.**

## Common traps

An exact-text assertion will flag valid alternative wording.

## What would break without this rule?

A passing single run can hide an unreliable feature.

<!-- plain -->

## What it is

Claude can choose among several plausible word pieces as it writes.

## Why it matters

Giving the same review to two readers may produce two reasonable labels. A single try gives a narrow view.

## How it works

Repeat the same case. Decide in advance what counts as success, even if the wording changes.

## Tiny example

For “good service, bad price,” test whether a clear rule gives a steadier label over several runs.

## Key rules

**Judge what the answer needs to accomplish. Try it more than once.**

## Common traps

Different wording can express the same correct answer.

## What would break without this rule?

One good result can make an unreliable setup look ready.
