# Claude Code permissions and the review gate

<!-- exam -->

## What it is

Claude Code explores, plans, and uses tools. Permission mode controls approvals, while the tool list and allow or deny rules shape available actions.

## Why it matters

Review belongs before high-impact actions. User, project, local project, and administrator settings have different scopes.

## How it works

First identify the session’s files, tools, and settings scope. Use plan mode to inspect before changing an unfamiliar project and default when edits or commands need review. acceptEdits can approve routine working-directory changes, including some deletions. In automation, dontAsk denies a request that would otherwise prompt. Restrict available tools separately from preapproval, and apply shared or managed deny rules where enforcement is required.

## Tiny example

For a review job, make only needed file tools available. Verify it can perform allowed edits and refuses edits outside its scope.

## Key rules

**Choose scope and mode for worst-case impact. An explicit deny can still apply in a bypass mode.**

## Common traps

An unattended job can still affect its output and pull request after its temporary runner is discarded.

## What would break without this rule?

Broad approvals can allow out-of-scope changes on a real project.

## Watch Out — The approval that disappeared

A broad permission setting took away the one review prompt that mattered during cleanup. The task could reach directories outside the intended scope.

## Decision table

| Setting scope | Who gets it | Use |
| --- | --- | --- |
| User | One person's projects | Personal defaults |
| Project | People and automation loading the shared project | Team constraints and defaults |
| Local project | One person in one project | Personal preferences for this working copy |
| Managed | An organization under administrator policy | Central governance and non-overridable restrictions |

<!-- plain -->

## What it is

Claude Code is a helper that can read and change project files. Settings decide when it needs to stop and ask.

## Why it matters

A helper can follow a plan and still touch the wrong area if you give it every tool.

## How it works

First check which room the helper is working in, which tools are in the bag, and which rules apply there. Start in plan mode when you need to inspect a new project. A quicker editing mode can also let routine deletions through. If a background job has nobody to answer a prompt, give it only the tools and permissions needed for its task, and protect sensitive places with an enforced block.

## Tiny example

An automated review can receive only a file viewer and editor, with edits limited to the named folder.

## Key rules

**Use a real barrier around the place that matters and review high-impact work before release.**

## Common traps

Someone can still send a bad change from a practice room or temporary computer.

## What would break without this rule?

Files outside the job may be changed or lost.

## Watch Out — The approval that disappeared

The helper cleaned an extra room because every door was open. Mark the right rooms and keep the lock on protected ones.

## Decision table

| Setting scope | Who gets it | Use |
| --- | --- | --- |
| User | One person's projects | Personal defaults |
| Project | People and automation loading the shared project | Team constraints and defaults |
| Local project | One person in one project | Personal preferences for this working copy |
| Managed | An organization under administrator policy | Central governance and non-overridable restrictions |
