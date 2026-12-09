# Assemble a stream before acting

<!-- exam -->

## What it is

Streaming sends the parts of a message as server-sent events.

## Why it matters

Early text can reach users quickly, but partial blocks are unsafe as completed inputs.

## How it works

Append deltas to each indexed block. Read final cumulative usage and stop_reason from the last message_delta. Save the full turn only on message_stop. Discard an interrupted turn and retry when safe.

## Tiny example

A content_block_stop ends one block. A later message_stop ends the entire response, and the stop reason tells you whether the reply fit.

## Key rules

**Run client tools only once the required block and assistant turn have finished.**

## Common traps

Do not add cumulative counts together or commit partial tool_use to history.

## What would break without this rule?

The next turn may fail pairing rules or execute a partly assembled action.

## Watch Out — The partial tool call saved after a drop

A stream ended before its completion event, but the app saved the partial assistant turn. The next request failed because the tool-use exchange could not be completed.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Long live replies and transport that benefits from ongoing activity |
| Adds cost or complexity | Event assembly, retries, and final usage handling |
| Use a different approach | Use one complete reply for short work or an offline batch when a person can wait |

<!-- plain -->

## What it is

Claude sends the reply a piece at a time, like handing out pages as they finish printing.

## Why it matters

You can read a page early. The app still needs the last page and the end marker before using the whole order.

## How it works

Put fragments together in sequence and read the last running total. If the line drops, keep the unfinished order out of the records.

## Tiny example

Wait for the end of the whole packet. A chapter can end while the next chapter is still printing, and the last slip explains if the printer ran out of paper.

## Key rules

**Treat a reply as complete when its end marker arrives.**

## Common traps

Adding every score update would count earlier points twice.

## What would break without this rule?

The app may look up the wrong item or fail to continue the conversation.

## Watch Out — The partial tool call saved after a drop

A partly printed order ended up in the finished pile. Wait for the last sheet and discard an interrupted draft before retrying.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Showing a reply while it is being written |
| Adds cost or complexity | The app must keep the pieces in order and recognize the end |
| Use a different approach | Take a whole short reply at once, or collect a batch later |
