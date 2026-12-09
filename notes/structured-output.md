# Structured output and true values

<!-- exam -->

## What it is

Structured outputs constrain the JSON shape. Business-rule validation checks whether the values make sense.

## Why it matters

A parseable number can still be wrong, and a required string can force fabrication when an optional value is absent.

## How it works

Give legal absent values such as null where the receiving system needs the key. Check the stop reason for a refusal or an incomplete reply before using the result. Parse the structured response, validate the required fields and types, and check cross-field facts in code. If a free-text fallback fails a check, report the problem or hold it for review before taking action.

## Tiny example

For an invoice, recompute tax from the known regional rate and subtotal before posting.

## Key rules

**Validate form and meaning separately. Keep numeric range and cross-field checks in application code where the output schema cannot enforce them.**

## Common traps

A schema description guides interpretation but cannot make a plausible number true.

## What would break without this rule?

Incorrect amounts and fabricated blanks can reach downstream records.

## Decision table

| Need | Use | Limit |
| --- | --- | --- |
| Readable fields and types | Structured output schema | Handle refusal or truncation separately |
| Required key with a legitimately missing value | Allow null along with the ordinary type | Keep the key the receiver needs |
| Numeric ranges or values that must agree | Check in application code | Shape checking cannot confirm the value is true |
| A meaningful description or example | Describe how to interpret the field | Guidance still needs verification |

<!-- plain -->

## What it is

A fixed form tells Claude what each answer box ought to contain.

## Why it matters

A neatly written tax amount can still be the wrong amount.

## How it works

Give a blank box a legal “no value” choice. Check whether Claude finished the form before reading its boxes. Then check that each box contains the right kind of answer and compare the numbers against something you already know. If an ordinary written reply cannot pass those checks, pause it before the program uses it.

## Tiny example

Check a 7% tax with a calculator before recording the invoice.

## Key rules

**Check that each box has the right kind of entry and that its value makes sense.**

## Common traps

Asking Claude to rate its own answer can miss the same error again.

## What would break without this rule?

A valid-looking form can post a bad refund or invent a detail nobody supplied.

## Decision table

| Need | Use | Limit |
| --- | --- | --- |
| Readable fields and types | Structured output schema | Handle refusal or truncation separately |
| Required key with a legitimately missing value | Allow null along with the ordinary type | Keep the key the receiver needs |
| Numeric ranges or values that must agree | Check in application code | Shape checking cannot confirm the value is true |
| A meaningful description or example | Describe how to interpret the field | Guidance still needs verification |
