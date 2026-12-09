# Skills, commands and plugin releases

<!-- exam -->

## What it is

A Skill loads a repeatable procedure on demand. A custom command gives a named entry point, and a plugin distributes related components together.

## Why it matters

Loading all procedures every time wastes context. Distribution and compatibility must be tested together.

## How it works

Write a matching description, parameterize changing input, document runtime dependencies, and package tested releases. Claude Code uses local discovery, Messages API skills run inside a provider container, and Agent SDK filesystem sources are configurable.

## Tiny example

Use the migration Skill for migration work and keep short, universal conventions in CLAUDE.md. Pin a compatible plugin plus Claude Code pair for CI.

## Key rules

**Choose packaging by use and scope. Verify availability, beta requirements, and version conventions for the platform.**

## Common traps

A developer's local command may rely on files or tools absent in other runtimes.

## What would break without this rule?

Others may install the same package and still get different or failing behavior.

## Watch Out — The plugin that ran on only one machine

A portable package assumed local dependencies. State the assumptions and test in a clean environment with just the declared dependencies.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Sharing repeatable procedures across compatible environments |
| Adds cost or complexity | Every environment has its own loading, tool, and package behavior |
| Use a different approach | Use CLAUDE.md for always-on guidance or a command for an explicit trigger |

<!-- plain -->

## What it is

A Skill is a labeled instruction card you open for a certain job. A plugin is a box of related cards and tools.

## Why it matters

The helper can keep its desk clear and still have the moving checklist when moving day comes.

## How it works

Write a label that says when to open the card. Leave a blank for whatever changes each run. Give other people a tested edition of the kit.

## Tiny example

Run the same audit command with today's listing number, and use the migration card only when moving work.

## Key rules

**Use separate instructions for everyday rules and occasional procedures, and test the kit in the place it will run.**

## Common traps

A card can say “get the tool from my desk” when the recipient works in a different building.

## What would break without this rule?

A shared procedure can be unavailable or break even after a successful installation.

## Watch Out — The plugin that ran on only one machine

The kit worked next to the tools already on its maker's desk. A new user opened an incomplete kit.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Sharing a checklist you can open when needed |
| Adds cost or complexity | Workers may open the same card in rooms with different tools |
| Use a different approach | Keep daily rules on the noticeboard, or give a known action a named button |
