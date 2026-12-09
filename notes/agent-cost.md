# Cost, latency and multi-agent trade-offs

<!-- exam -->

## What it is

Agent work pays for each call, repeated startup context, tool activity, and generated output. Parallel execution can reduce waiting while increasing total work.

## Why it matters

The most effective cost lever depends on actual per-component usage and the reliability floor.

## How it works

Measure tokens, cache reads and writes, calls, elapsed time, and quality by stage. Use smaller tested workers, narrow handoff inputs, caps, and grouping when it reduces repeated overhead.

## Tiny example

Suppose repeated input is 60% of the current bill. If caching cuts that part of the bill in half after cache-write costs, the total saving is about 30%, with other costs and request counts held fixed. Check actual usage and quality before expanding the change.

## Key rules

**Optimize the largest measured cost without breaking quality or deadline constraints.**

## Common traps

Cutting generated length barely helps when repeated input dominates. Small tasks rarely need a separate agent each.

## What would break without this rule?

Fan-out can multiply bills and inputs while the overall result barely improves.

## Watch Out — The parallel setup that tripled the bill

The team split the work without measuring repeated startup and coordination costs. Compare the single-agent baseline and instrument each delegate.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Independent work with measurable latency or quality gains |
| Adds cost or complexity | Repeated context, coordination, observability and reliability costs |
| Use a different approach | Use one worker or fixed code for small predictable jobs |

<!-- plain -->

## What it is

Each helper costs time to brief before doing any work. Giving six people the same thick packet can be expensive.

## Why it matters

Faster completion can still mean paying for more total work.

## How it works

Count which steps cost the most. Give helpers just the pages they need and send related errands together when it fits the deadline.

## Tiny example

Imagine paying $100 for a job, with $60 spent handing out the same packet. If reusing the packet brings that part down to $30 and the rest stays at $40, the new total is $70. Check the final work before making the change permanent.

## Key rules

**Change the part of the bill that's actually large.**

## Common traps

Shorter final notes save little if most of the bill is for starting each helper.

## What would break without this rule?

Pay goes up without a useful gain in speed or accuracy.

## Watch Out — The parallel setup that tripled the bill

Many helpers repeated the same briefing. Count the work you duplicated and keep only splits that earn their cost.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Separate errands that can run at the same time |
| Adds cost or complexity | Briefing and collecting from many helpers takes time |
| Use a different approach | Use one worker for a short familiar checklist |
