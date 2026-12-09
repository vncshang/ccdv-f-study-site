# Package a reusable accelerator

<!-- exam -->

## What it is

An accelerator is a working solution packaged for configuration and reuse, with documented environment assumptions.

## Why it matters

Reuse fails when customer names, endpoints, constraints, or local dependencies are implicit.

## How it works

Parameterize variable inputs; include a runnable example, evaluation evidence and the relevant action log. Mark what belongs to the customer environment.

## Tiny example

Package a configurable agent template together with an example setup and output checks.

## Key rules

**Package assumptions and proof with the working asset. Keep credentials and customer-specific data out of the kit.**

## Common traps

A prototype tied to one customer's file paths can appear reusable until a fresh setup tries it.

## What would break without this rule?

The next project may have to rebuild the work or pick up unsafe defaults.

## Watch Out — The starter template that could not travel

Local assumptions and customer-specific settings were baked in. A clean test setup would have exposed the missing parameters and documentation.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Repeated work with stable and configurable parts |
| Adds cost or complexity | Upkeep, clean examples and evaluation evidence |
| Use a different approach | Keep a one-off delivery simple when reuse has no known owner |

<!-- plain -->

## What it is

An accelerator is a kit for a job people have already done once.

## Why it matters

A kit is only useful if the next person knows what to bring and how to check it works.

## How it works

Put the common instructions in the box. Mark the blanks for names and addresses, give a small practice job, and include an activity record.

## Tiny example

Give the next team a starter checklist and a sample setup with no real customers in it.

## Key rules

**Write down assumptions the next person needs and show one working run.**

## Common traps

A kit with your building's address filled in can send someone else to the wrong place.

## What would break without this rule?

The second team has to rebuild the package before doing its work.

## Watch Out — The starter template that could not travel

Everything fit the first room because it was built there. Leave blanks for changing details and try the kit in an empty room.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A kit people will open again |
| Adds cost or complexity | Keep the pieces and instructions current |
| Use a different approach | Use a single checklist for work that will happen once |
