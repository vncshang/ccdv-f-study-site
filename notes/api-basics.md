# SDK, REST and response patterns

<!-- exam -->

## What it is

Raw REST and an SDK reach the same Claude API. An SDK packages request building, authentication, retries, and response reading.

## Why it matters

The communication pattern decides what waits and what the application must manage.

## How it works

A synchronous request receives one completed reply. A stream delivers events as work proceeds. Nonblocking async calls handle concurrent live work. Batches are queued offline work.

## Tiny example

Give a live chatbot streamed text and place a nightly evaluation in an offline batch.

## Key rules

**Choose delivery based on who is waiting and when the full result is required.**

## Common traps

Async application calls and the Message Batches API solve different waiting problems.

## What would break without this rule?

A user may be left waiting behind a bulk job, or many live calls may occupy resources unnecessarily.

## Decision table

| Need | Response pattern | Trade-off |
| --- | --- | --- |
| Short live result | One completed response | Simple assembly, user waits for the whole result |
| Show progress during a long result | Streaming | Build the reply from pieces |
| Many live requests | Nonblocking calls | Manage concurrency and rate |
| Independent offline requests | Message Batches API | Lower cost with deadline trade-off |

<!-- plain -->

## What it is

An API is an agreed way for programs to ask each other for things. An SDK is a kit that fills in some of the paperwork.

## Why it matters

You can wait for a full parcel, watch the contents arrive piece by piece, or send a stack for later.

## How it works

Decide whether somebody is waiting now. A program can also do useful work while a live request is under way.

## Tiny example

A chat shows the reply as it arrives. A stack of reports can finish overnight.

## Key rules

**Match the way results arrive to the person's deadline.**

## Common traps

Doing several live errands at once still differs from sending the stack away for later.

## What would break without this rule?

A waiting customer may get no answer in time.

## Decision table

| Need | Response pattern | Trade-off |
| --- | --- | --- |
| Short live result | One completed response | Simple assembly, user waits for the whole result |
| Show progress during a long result | Streaming | Build the reply from pieces |
| Many live requests | Nonblocking calls | Manage concurrency and rate |
| Independent offline requests | Message Batches API | Lower cost with deadline trade-off |
