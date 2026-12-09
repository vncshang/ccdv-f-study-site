# Offline batches and live requests

<!-- exam -->

## What it is

The Message Batches API queues independent requests for offline processing and returns a batch ID to track.

## Why it matters

Its lower per-token rate trades immediate response for a completion window reported by the course as up to 24 hours.

## How it works

Submit individual requests together, poll, collect per-item outcomes, and recover failed or expired items by ID. The course lists 100,000 requests or 256 MB, whichever comes first.

## Tiny example

Grade one essay per request, store grades by essay ID, and run the stack overnight.

## Key rules

**Use batches when the deadline supports delayed results. Verify current limits and pricing.**

## Common traps

A loop of thousands of synchronous calls is not a batch, and grouping many essays into one prompt can harm coverage.

## What would break without this rule?

Waiting users may time out or individual items may silently be missed.

## Watch Out — The nightly job that hit rate limits

Many synchronous calls were sent in a loop. The actual batch interface fit the offline deadline and returned tracked per-request results.

## Decision table

| Work | Pattern | Reason |
| --- | --- | --- |
| Person needs the result now | Synchronous or streaming | The answer must arrive in the live interaction |
| Independent nightly jobs | Message Batches API | Lower price when completion can wait |
| Time-intensive remote operation | Start plus poll by job ID | Short calls can continue a long job |

<!-- plain -->

## What it is

Send a stack of individual jobs and get a collection number.

## Why it matters

A shared drop-off can cost less when nobody needs to stay at the counter.

## How it works

Give each item its own number and check which items came back. Set aside failed ones to handle again.

## Tiny example

Send each essay on its own grading slip, then collect the whole class's results later.

## Key rules

**Use the stack method when the work can wait, and keep track of each item.**

## Common traps

Making a long line of ordinary calls still makes a long line.

## What would break without this rule?

A few items can go missing without anybody noticing.

## Watch Out — The nightly job that hit rate limits

The team carried each slip to the counter separately. Hand over one stack and check off each receipt on the way back.

## Decision table

| Work | Pattern | Reason |
| --- | --- | --- |
| Person needs the result now | Synchronous or streaming | The answer must arrive in the live interaction |
| Independent nightly jobs | Message Batches API | Lower price when completion can wait |
| Time-intensive remote operation | Start plus poll by job ID | Short calls can continue a long job |
