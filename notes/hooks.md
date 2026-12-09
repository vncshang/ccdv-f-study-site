# Hook timing and actual enforcement

<!-- exam -->

## What it is

Hooks run when a configured event occurs. PreToolUse can block execution; PostToolUse can handle returned results, logging, and follow-up after an action.

## Why it matters

A printed message or a later audit can record a violation while the action still goes through.

## How it works

Match the relevant tools. For the course's command hook, exit 2 with stderr can block on PreToolUse. Timo also describes structured deny and an Agent SDK result replacement. Confirm runtime support.

## Tiny example

Try an allowed test case and a protected decoy case. Verify the protected file remains unchanged.

## Key rules

**Use an enforced before-action decision when a side effect must be prevented. Test the actual effect and the match coverage.**

## Common traps

A success exit with a “blocked” message, or a check after the action, can leave no effective barrier.

## What would break without this rule?

A protected action can succeed while the team believes the control stopped it.

## Decision table

| Event | Moment | Typical job |
| --- | --- | --- |
| PreToolUse | Before the action | Block forbidden calls or enforce a boundary |
| PostToolUse | After the action | Log, format, test or sanitize where runtime supports it |
| UserPromptSubmit | Before the prompt is processed | Validate or add applicable context |
| Notification | On a matching notification | Signal a permission wait |
| Stop | When the main response ends | Notify that a response is ready |
| SessionStart or SessionEnd | On session start or resume, or on close | Initialize or finalize durable records |

<!-- plain -->

## What it is

A hook is an automatic check triggered at a set moment, like a guard at the door.

## Why it matters

A bell after the door opens can report an entry. A guard at the door can refuse it.

## How it works

Set the check to watch every relevant action. Use the result the app understands as a refusal, then try it on a harmless protected file.

## Tiny example

Check that the file still has its original contents, even if the screen reports a block.

## Key rules

**Match the moment to the job. Put the block before the action and verify the result.**

## Common traps

A warning printed on a receipt does not undo what already happened.

## What would break without this rule?

The app can show a comforting warning while files still change.

## Decision table

| Event | Moment | Typical job |
| --- | --- | --- |
| PreToolUse | Before the action | Block forbidden calls or enforce a boundary |
| PostToolUse | After the action | Log, format, test or sanitize where runtime supports it |
| UserPromptSubmit | Before the prompt is processed | Validate or add applicable context |
| Notification | On a matching notification | Signal a permission wait |
| Stop | When the main response ends | Notify that a response is ready |
| SessionStart or SessionEnd | On session start or resume, or on close | Initialize or finalize durable records |
