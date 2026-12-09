# Project instructions and subagent context

<!-- exam -->

## What it is

CLAUDE.md supplies project context. Path-scoped rules apply where their configured patterns match, and isolated subagents receive a separate task context.

## Why it matters

Packing detailed one-off procedures into always-loaded instructions uses tokens and can dilute critical directions.

## How it works

Import authoritative shared documents when they must load with the project. Use a paths field for scoped rules. Give a subagent explicit task constraints and list any needed skills in its configuration.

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

Have the noticeboard automatically bring in a shared document when everyone needs it. Hand each helper a separate brief for its work.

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
