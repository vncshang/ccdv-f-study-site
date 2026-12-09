# Make a contribution easy to verify

<!-- exam -->

## What it is

A contribution-ready asset matches the destination and includes the focused change, an example, tests, and clear rights and attribution.

## Why it matters

Maintainers need to reproduce the behavior and review permission to share it.

## How it works

Confirm rights before submitting. Give a clean minimal example and environment assumptions. Attach a narrow test for the changed behavior.

## Tiny example

Send a focused tool fix with a small scenario that an unfamiliar maintainer can run.

## Key rules

**Make the proof portable and respect the contribution channel's ownership requirements.**

## Common traps

A change that depends on customer-only systems or private data cannot be verified as submitted.

## What would break without this rule?

A maintainer cannot determine if the contribution is usable or appropriate to accept.

## Watch Out — The contribution a maintainer could not verify

The submitted change lacked a runnable independent example and cited setup assumptions that were never written down. Include the proof with the change.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A focused change with ownership clear and a runnable check |
| Adds cost or complexity | Preparing reproducible examples and checking rights take time |
| Use a different approach | Keep project-specific material inside its approved workspace |

<!-- plain -->

## What it is

Give the person who looks after the shared kit one change they can try themselves.

## Why it matters

A message saying “it worked here” leaves them without the materials to check it.

## How it works

Make a small example with shareable material, write down what they need, and include a check that shows the change.

## Tiny example

Send a test slip with one specimen that shows the fix.

## Key rules

**Confirm you may share everything and make the example easy to run elsewhere.**

## Common traps

A test requiring your private binder leaves the maintainer stuck.

## What would break without this rule?

The fix can wait indefinitely because the person reviewing it cannot see it work.

## Watch Out — The contribution a maintainer could not verify

A reviewer got the revised recipe without the ingredients list. Send a simple test meal they can make in their own kitchen.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A clearly labeled improvement to a shared kit |
| Adds cost or complexity | A reviewer needs working instructions and permission to use the pieces |
| Use a different approach | Keep private project equipment on site |
