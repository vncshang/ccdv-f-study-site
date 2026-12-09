# Retriable errors, terminal errors and safe retries

<!-- exam -->

## What it is

Retriable failures can clear after a wait. Terminal failures require a changed request, authorization, or a valid resource.

## Why it matters

Immediate or layered retries can amplify load. Repeating a write can duplicate an effect if a result was lost.

## How it works

Use capped exponential backoff with jitter for temporary errors. Honor retry-after if provided and decide which layer owns retries so the SDK and app do not multiply attempts. Fix invalid requests before resending them. Check stop_reason even on an HTTP success, because a refusal needs a separate path. Return tool failures with is_error.

## Tiny example

For a lost account-creation receipt, retry with the same idempotency key so a completed action returns its existing result.

## Key rules

**Classify the cause. Apply finite retries only when recovery is plausible and the action is safe to repeat.**

## Common traps

A deleted file ID or failed authorization will not recover through longer backoff.

## What would break without this rule?

A temporary issue can flood the service, or a retry can create an extra payment.

## Watch Out — The first rate-limit response stopped the run

The development test never hit a temporary rate limit. Add capped retries around transient failures and test them explicitly.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Transient service failures with safe replay |
| Adds cost or complexity | Extra waiting and cost, especially if the SDK also retries |
| Use a different approach | Correct bad input, access or missing files and surface a clear error |

## Decision table

| Signal in the course | Action | Check |
| --- | --- | --- |
| 429, too many requests | Honor retry-after when present and use capped backoff with jitter | Actual quota and any retries already occurring |
| 529 or transient 5xx | Back off within a cap, then use the fallback or report failure | Service overload versus a lasting request problem |
| 400, 401, 403 or 404 | Fail fast and fix input, access, or the reference | A deleted file will need a new reference |
| Tool failure | Flag it to Claude and retry only if recovery is plausible | Avoid treating an error as an empty success |

<!-- plain -->

## What it is

Some failures are like a busy phone line. Others are like dialing a number that no longer exists.

## Why it matters

Waiting helps a busy line. A disconnected number needs different information.

## How it works

Wait longer between a few tries and follow any wait time the service gives you. Let one part of the app handle the waiting so two parts do not each retry. Check why Claude stopped even when the server says the request went through. If the earlier action may already have happened, send the same receipt number.

## Tiny example

Ask for the same account-opening ticket after losing its receipt so the bank can return the existing result.

## Key rules

**Check whether time can fix the problem before trying again.**

## Common traps

A quiet empty result can look like success when the lookup failed.

## What would break without this rule?

Retrying can pile on extra work or repeat a real-world action.

## Watch Out — The first rate-limit response stopped the run

The first busy signal ended the whole job. Allow space between a few attempts and decide what to report if each fails.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A busy line that may clear |
| Adds cost or complexity | People still wait during each retry |
| Use a different approach | Fix a wrong number first |

## Decision table

| Signal in the course | Action | Check |
| --- | --- | --- |
| 429, too many requests | Honor retry-after when present and use capped backoff with jitter | Actual quota and any retries already occurring |
| 529 or transient 5xx | Back off within a cap, then use the fallback or report failure | Service overload versus a lasting request problem |
| 400, 401, 403 or 404 | Fail fast and fix input, access, or the reference | A deleted file will need a new reference |
| Tool failure | Flag it to Claude and retry only if recovery is plausible | Avoid treating an error as an empty success |
