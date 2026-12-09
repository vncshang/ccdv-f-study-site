# Retrieve the right evidence

<!-- exam -->

## What it is

Retrieval brings selected source material into a request. A search path can fail at chunking, retrieval, or the model's use of retrieved evidence.

## Why it matters

Correct information must reach the model with enough context and clear attribution.

## How it works

Supply the full document set when it fits the budget and stays current. Retrieve only relevant passages when the collection is large, expensive to send, or changes often. Use stable metadata such as property ID for hard filters, preserve section titles, and test the retrieved passages independently of the answer.

## Tiny example

Search only the hotel associated with the booking, then quote its policy section.

## Key rules

**Apply eligibility filters before ranking. Cite the source used and return “not found” when the supplied documents do not contain the answer.**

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

Give Claude the whole booklet when it is short and current. For a large or frequently updated library, fetch only the useful pages. Use the booking number to pick the hotel first, and keep the manual name and chapter with each excerpt.

## Tiny example

Look up hotel 104's parking rules and keep the heading attached to the returned paragraph.

## Key rules

**Show which page supports the answer. If none of the right hotel’s pages answer the question, say it was not found.**

## Common traps

Piling up similar-looking pages makes picking the right one harder.

## What would break without this rule?

Someone can be told a rule that applies at another hotel.
