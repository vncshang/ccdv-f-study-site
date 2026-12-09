# Evals, golden sets and calibrated judges

<!-- exam -->

## What it is

An eval contains inputs, expected behaviors, grading, and release thresholds. A golden set is a known reference, and a holdout measures changes on cases kept separate from tuning.

## Why it matters

A demo misses rare cases and cannot establish a stable release score.

## How it works

Use an exact match for a known target, program checks for verifiable properties, and a rubric-guided independent judge for open-ended quality. Confirm human agreement before calibrating the judge on labeled samples.

## Tiny example

Check every recommended product against the approved register. Score useful explanation quality with a calibrated judge.

## Key rules

**Name the quality, time and risk thresholds before testing and cover important failure modes.**

## Common traps

A judge does not measure real latency or experience facts only present in an authoritative list.

## What would break without this rule?

A release can pass every recorded check while the important thing people need is failing.

## Watch Out — The demo missed the edge case

Existing checks and happy-path inputs passed even though the extraction failed in an underrepresented case. Add representative edge cases and grade the actual required property.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Representative cases and graders matched to the property |
| Adds cost or complexity | Human labeling, calibration and extra judge calls take effort |
| Use a different approach | Use a program for exact conditions and a human review where judgment is still uncertain |

## Decision table

| Output | Grade with | Watch for |
| --- | --- | --- |
| One correct value or label | Exact match | Equivalent paraphrases where the task permits them |
| Form, bounds or lookup against known data | Code check | Well-formed answers can still fail other needs |
| Tone, usefulness or faithfulness | Independent LLM-as-judge with calibrated rubric | Noisy or unreliable human reference |

<!-- plain -->

## What it is

Make a stack of practice tasks and a clear marking guide before deciding the work is ready.

## Why it matters

A single demonstration is like looking at only one question on a test.

## How it works

Let a program check exact answers. Have a separate reader score judgment calls, and make sure human readers agree on what each score means.

## Tiny example

Compare each product to the official list. Ask a trained reader to rate whether the explanation is helpful.

## Key rules

**Choose the simplest check that can observe the actual success condition.**

## Common traps

A high helpfulness score can hide an answer that recommends the wrong product.

## What would break without this rule?

A nice demonstration can pass while rare, costly mistakes keep happening.

## Watch Out — The demo missed the edge case

The sample test never asked the difficult question. Add that kind of question and grade what people actually need.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Practice tasks that cover what will really happen |
| Adds cost or complexity | People need time to make and compare a good marking guide |
| Use a different approach | Use a calculator for exact work and a trained reader for subjective work |

## Decision table

| Output | Grade with | Watch for |
| --- | --- | --- |
| One correct value or label | Exact match | Equivalent paraphrases where the task permits them |
| Form, bounds or lookup against known data | Code check | Well-formed answers can still fail other needs |
| Tone, usefulness or faithfulness | Independent LLM-as-judge with calibrated rubric | Noisy or unreliable human reference |
