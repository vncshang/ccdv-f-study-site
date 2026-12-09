# Plan the application lifecycle and release gates

<!-- exam -->

## What it is

Discovery, design, build, validation, deployment, and operation each have evidence needed before promotion.

## Why it matters

Release quality and post-release recovery depend on the same observable requirements defined early.

## How it works

Map outcomes to tests and measure the current baseline. A limited release lets you check what the revised integration actually did for a small group. Use an audit of the real result when the risk concerns a consequential action, and keep the prior version ready for rollback.

## Tiny example

Audit correct refund amounts on the limited release and retain the prior version for reversal.

## Key rules

**Gate a transition on evidence, including post-release measurements and an owner for operating the system.**

## Common traps

Normal request error rates do not prove that actual refund amounts are correct.

## What would break without this rule?

A wrong version can reach all users before the team can identify and reverse it.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Projects with clear checkpoints and operational ownership |
| Adds cost or complexity | Evidence and staged releases take time to design and run |
| Use a different approach | Use a smaller checklist for a short contained experiment |

<!-- plain -->

## What it is

Move a build from idea to trial to daily use with a check at each handoff.

## Why it matters

An approval to build a bridge cannot stand in for checking that the finished bridge is sound.

## How it works

Test the expected outcomes first. Let a small audience use the new version and check what actually happened to those requests. If a refund went wrong, check the refund record. Keep the last working setup ready so you can switch back.

## Tiny example

Let a few customers use a new refund flow and compare their refunds to finance records.

## Key rules

**Check the thing that would hurt users and make it easy to return to the working setup.**

## Common traps

An app can stay online and still give the wrong refund.

## What would break without this rule?

A mistaken change can spread to everyone before it is caught.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Giving each stage a go-ahead based on something checked |
| Adds cost or complexity | People need time to test and review each important handoff |
| Use a different approach | A short trial still needs only the checks relevant to its risk |
