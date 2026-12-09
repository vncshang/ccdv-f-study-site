# Retrieve the right evidence

<!-- exam -->

## What it is

Retrieval brings selected source material into a request. A search path can fail at chunking, retrieval, or the model's use of retrieved evidence.

## Why it matters

Correct information must reach the model with enough context and clear attribution.

## How it works

Use stable metadata such as property ID for hard filters. Preserve section titles and test the retrieved passages independently of the answer.

## Tiny example

Search only the hotel associated with the booking, then quote its policy section.

## Key rules

**Apply eligibility filters before ranking and verify the actual source used.**

## Common traps

More results or a prompt to ignore the wrong hotel can leave confusable material in context.

## What would break without this rule?

A polished answer may cite the policy of a different property.

<!-- plain -->

## What it is

Give Claude the useful pages from the right filing cabinet.

## Why it matters

When two hotels sound alike, a good answer still needs the right hotel's rule book.

## How it works

Use the booking number to pick the hotel first. Keep the manual name and chapter with each excerpt.

## Tiny example

Look up hotel 104's parking rules and keep the heading attached to the returned paragraph.

## Key rules

**Check which papers were handed over before judging how well Claude wrote the answer.**

## Common traps

Piling up similar-looking pages makes picking the right one harder.

## What would break without this rule?

Someone can be told a rule that applies at another hotel.
