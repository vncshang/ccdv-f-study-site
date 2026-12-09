# Diagnose the prompt before expanding it

<!-- exam -->

## What it is

Production prompts combine system instructions, separated inputs, worked examples, and explicit output constraints.

## Why it matters

Each resolves a distinct type of failure: role confusion, untrusted input, ambiguous boundaries, or incorrect response shape.

## How it works

Start with a failing example and the expected result. Put stable application policy in system instructions and the current task or input in the user message. Validate the input before inserting it. Keep incoming text in a labeled data region and escape delimiters the application interprets. For unclear decisions, add an example of the boundary case. For malformed output, specify the legal shape and validate the response. Run the failing case and the examples that already passed to check for regressions.

## Tiny example

A ticket classifier gets a closed list of labels, tagged ticket text, and an example for a borderline ticket.

## Key rules

**Separate instructions from data. Specify permitted output and test negative cases after each change.**

## Common traps

Adding a forceful instruction can fix the missed case while introducing false positives.

## What would break without this rule?

The next revision can look better on a demo and fail across the full test set.

## Watch Out — The prompt that kept growing

A classifier returned sentences instead of a label. Repeated expansions kept the missing output restriction unresolved. The revised prompt supplied a fixed label set, input boundary, and examples.

## Decision table

| Symptom | First change | Evidence to recheck |
| --- | --- | --- |
| The reader follows text inside a ticket | Give the text distinct tags and define its role | A command-like ticket stays a ticket |
| Answers use several formats | Give a fixed label set or response shape | The receiving program accepts each result |
| A borderline case keeps changing | Give a worked case that shows the boundary | Earlier passing cases still pass |

<!-- plain -->

## What it is

Give Claude the job, a labeled box for the material to read, an example, and a clear answer shape.

## Why it matters

If a worksheet keeps coming back wrong, its missing box matters more than its length.

## How it works

Start with the worksheet that came back wrong. Put the rules that apply to every job above the current customer's request. Put the customer's words in their own box, and have your program check that the box accepts them as text. Show one close call if Claude keeps picking the wrong label. If it keeps filling in the wrong boxes, show the required form and have the program check it. Try the original failing case and earlier ones that worked.

## Tiny example

Put a customer's message in a box marked “ticket.” Show the accepted labels and a tricky example.

## Key rules

**Fix the specific piece the result was missing.**

## Common traps

Repeating “always” can make the helper apply a rule to the wrong cases.

## What would break without this rule?

A fix for one mistake can create a new one elsewhere.

## Watch Out — The prompt that kept growing

The team kept writing longer directions for a form that still had no answer box. Add the answer box and run the same tickets again.

## Decision table

| Symptom | First change | Evidence to recheck |
| --- | --- | --- |
| The reader follows text inside a ticket | Give the text distinct tags and define its role | A command-like ticket stays a ticket |
| Answers use several formats | Give a fixed label set or response shape | The receiving program accepts each result |
| A borderline case keeps changing | Give a worked case that shows the boundary | Earlier passing cases still pass |
