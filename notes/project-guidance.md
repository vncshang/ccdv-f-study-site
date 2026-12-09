# Project instructions and subagent context

<!-- exam -->

## What it is

CLAUDE.md supplies project context. Path-scoped rules apply where their configured patterns match, and isolated subagents receive a separate task context.

## Why it matters

Packing detailed one-off procedures into always-loaded instructions uses tokens and can dilute critical directions.

## How it works

Import shared documents explicitly when they must load with the project. Use the paths field for rules that apply to particular files. For an Agent SDK subagent, the description tells the parent when to delegate. The prompt tells the subagent how to work. Specify its tools and limits, and pass the source IDs and acceptance criteria it needs in the handoff. If delegation never starts, check that the parent has access to the Agent tool. If a mandatory check is skipped, attach a hook to the relevant event and test it on a matching operation.

## Sessions and settings

First identify where Claude Code actually runs. Local CLI, IDE, and Desktop Local sessions can use local files and settings. A cloud session opened from web, mobile, or Desktop Cloud uses its cloud environment and repository setup. Remote Control lets a web or mobile client reach a session that still runs on your machine. When a direction is missing, check which CLAUDE.md and scoped Rules files actually loaded. For behavior enforced by settings.json, identify the source of the effective setting. A developer's personal settings cannot override an enforced managed policy.

## Session controls

Use /context to inspect what occupies the session, /compact to summarize history when work should continue, and /clear to start with a clean conversation. Resume the exact prior session when the same task still needs its history. For CI, use headless execution with a machine-readable output format. Read the final result to decide whether the job passed. Streaming records let the caller observe progress before the final result arrives.

## Tiny example

Keep test conventions in CLAUDE.md, load file-type guidance only for matching paths, and pass the worker both local and shared rules.

## Key rules

**Keep universal guidance short. Specify scope in the rule metadata and pass needed context in each handoff.**

## Common traps

A folder name alone does not set the rule's scope. A mention of a file does not guarantee its contents are loaded.

## What would break without this rule?

Instructions can fail to reach the right session or fill context for unrelated work.

## Watch Out — The instruction file that grew too large

Every convention was placed in the always-loaded file. Moving narrow rules to their own matching scope and enforcing critical actions with hooks kept essential guidance visible.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Short always-on guidance with specific path-scoped rules and isolated tasks |
| Adds cost or complexity | Each always-loaded instruction costs context and scoped rules need paths that actually match |
| Use a different approach | Use a hook for mandatory checks and a skill for a task-specific procedure |

## Decision table

| Need | Mechanism | When it applies |
| --- | --- | --- |
| Short shared project guidance | CLAUDE.md, plus explicit imports where needed | When the project instructions load |
| Guidance only for matching paths | Rules file with paths metadata | When work matches the declared scope |
| Repeatable procedure | Skill | When it matches the task or is called by name |
| Automatic check or follow-up | Hook | At the configured event |
| Independent work with a smaller view of the case | Subagent | When delegated with explicit inputs |

<!-- plain -->

## What it is

Put the rules everyone needs on the project noticeboard. Keep room-specific directions for the rooms they apply to.

## Why it matters

A wall of all possible manuals can hide the one instruction every visitor needs.

## How it works

Have the noticeboard bring in a shared document when everyone needs it. Give each helper a label saying when to call it and a short brief saying how to do the job. Add the records it needs and a small tool bag. If nobody gets called, check whether the coordinator can assign work. If a check has to happen every time, connect it to the action so the program runs it automatically.

## Sessions and settings

First find out where the work is actually happening. Claude Code in a terminal, a code editor, or Desktop Local can use the files and setup on your machine. A cloud session uses the files and setup in its own workspace. A phone can also act as a remote control for a session still on your computer. If a rule seems missing, check where it was written and which files it applies to. Company locks still apply when an employee changes their own preferences.

## Session controls

Think of Claude's session as a desk with the current job's papers. /context checks what's taking up space, /compact saves a shorter account of work so far, and /clear gives you a clean desk. To finish yesterday's job, reopen that session. For an automatic test that nobody watches, have Claude hand the test program a result it can read and check. Live updates let the program see progress as it happens.

## Tiny example

Print the common test rule on the noticeboard and give database directions only when Claude opens matching files.

## Key rules

**Use one clear source for common instructions and a short handoff for each helper.**

## Common traps

Putting a rule in a folder is insufficient unless the loading rule names which files make it apply.

## What would break without this rule?

The helper can start with the wrong instructions or overlook one buried in the pile.

## Watch Out — The instruction file that grew too large

The noticeboard grew until no one could find the important rules. Give each room its own directions and use locks where people need a real barrier.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A short common notice plus directions for one room |
| Adds cost or complexity | Keep the notice readable and check that the room signs show up when needed |
| Use a different approach | Use a lock for access and a procedure card for optional jobs |

## Decision table

| Need | Mechanism | When it applies |
| --- | --- | --- |
| Short shared project guidance | CLAUDE.md, plus explicit imports where needed | When the project instructions load |
| Guidance only for matching paths | Rules file with paths metadata | When work matches the declared scope |
| Repeatable procedure | Skill | When it matches the task or is called by name |
| Automatic check or follow-up | Hook | At the configured event |
| Independent work with a smaller view of the case | Subagent | When delegated with explicit inputs |
