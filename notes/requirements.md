# Translate stakeholder needs into checks

<!-- exam -->

## What it is

Functional requirements state what the application must do. Infrastructure requirements describe where and how it must run and under which constraints.

## Why it matters

A team cannot defend a deployment choice if its constraints never became measurable conditions.

## How it works

Write down business outcomes, then derive checks for data handling, performance, audit, identity, and operating cost.

## Tiny example

An answer must cite a policy, every request must use an authorized region, and a release test must verify both.

## Key rules

**Translate each hard requirement into observable evidence and distinguish preferences from required conditions.**

## Common traps

Choosing a convenient first platform can hide a non-negotiable residency constraint.

## What would break without this rule?

An implementation can pass functional tests and still fail the customer's review.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Stated requirements with a testable result and owner |
| Adds cost or complexity | Early documentation and review take time |
| Use a different approach | Use the lightest record that still answers the decision for a small internal task |

<!-- plain -->

## What it is

Write what the customer needs the service to do and the rules it has to operate under.

## Why it matters

A delivery that arrives quickly still fails if it goes to an address the customer forbids.

## How it works

Turn each important requirement into something someone can check.

## Tiny example

Check both that the answer quotes the correct policy and that the request stayed in the approved place.

## Key rules

**Decide the requirements before picking a service and write how to prove each one.**

## Common traps

A convenience for the builder may conflict with the customer's hard rule.

## What would break without this rule?

A working demonstration may be unusable for the actual customer.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A clear checklist for the delivery and building rules |
| Adds cost or complexity | Someone must gather the right signatures up front |
| Use a different approach | Keep the checklist short when the job has few constraints |
