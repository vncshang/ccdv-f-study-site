# Test the seams and trace failures

<!-- exam -->

## What it is

Test layers observe different things. A trace follows the actual data and decision path of a request.

## Why it matters

A module can pass on its own while field names or types change at a handoff.

## How it works

Use unit checks for code, functional checks for the feature, integration checks at real interfaces, and end-to-end checks for the full outcome. Capture correlation IDs and sanitized values before and after seams.

## Tiny example

Compare the original lookup, Claude's requested update, and the payload written by the host.

## Key rules

**Inspect the observed handoff before changing prompts or tiers. Repeat stochastic cases and validate exact properties in code.**

## Common traps

Tests confined to mock payloads can miss what real components send each other.

## What would break without this rule?

Incorrect data can be saved even when individual parts report success.

## Watch Out — The pieces passed and the seam broke

Unit and functional checks passed, but the end-to-end flow failed as output crossed a boundary. Use the real data shape in a seam check.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Localizing errors and catching regressions at joins |
| Adds cost or complexity | Collect and sanitize traces, and maintain realistic fixtures |
| Use a different approach | For a plain code rule, start with a small exact check |

## Decision table

| Level | Isolates | Next useful check |
| --- | --- | --- |
| Unit | One function's behavior | Try the feature with real-looking inputs |
| Functional | One feature's intended output | Check its real neighboring component |
| Integration | A boundary or handoff | Run the complete user workflow |
| End-to-end | The result the user sees | Inspect the trace to locate a failing step |

<!-- plain -->

## What it is

Check each piece, check where pieces join, and then try the whole trip.

## Why it matters

Two people can do their jobs correctly and still pass a form with the wrong field between them.

## How it works

Keep a named receipt at each handoff and compare the same value down the line.

## Tiny example

Look at the number in the original lookup, the request to change it, and what reached storage.

## Key rules

**Find the handoff where the value changed before choosing a fix.**

## Common traps

A helper describing its own work is weaker evidence than the receipts.

## What would break without this rule?

A wrong number can reach storage while every isolated check is green.

## Watch Out — The pieces passed and the seam broke

Both desks passed their own practice run. The form changed shape as it moved between them. Test the actual handoff.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Following a receipt from one desk to the next |
| Adds cost or complexity | Keep useful records without copying secrets |
| Use a different approach | Test a single isolated job directly when that is the only risk |

## Decision table

| Level | Isolates | Next useful check |
| --- | --- | --- |
| Unit | One function's behavior | Try the feature with real-looking inputs |
| Functional | One feature's intended output | Check its real neighboring component |
| Integration | A boundary or handoff | Run the complete user workflow |
| End-to-end | The result the user sees | Inspect the trace to locate a failing step |
