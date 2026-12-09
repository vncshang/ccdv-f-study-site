# Workflow, agent and approval gates

<!-- exam -->

## What it is

A workflow predefines the path in code. An agent chooses steps during execution when the path cannot be enumerated.

## Why it matters

Agents add variable behavior, tool and context complexity, and a need for enforceable limits.

## How it works

Choose a custom Messages API loop when the application needs control of every turn and tool call. The Claude Agent SDK supplies the loop and tools while your team operates the runtime. Claude Managed Agents supplies a hosted, isolated runtime. Check the deployment's data, network, and audit requirements before choosing. Give the orchestrator responsibility for dispatch, deadlines, and acceptance checks. Delegate independent work with a narrow context, then validate each result before combining it. Bound turns and verify completion in code. Place human gates before irreversible actions.

## Tiny example

Code runs a fixed payroll checklist, Claude spots exceptions, and only an approver can release a held payment.

## Key rules

**Choose the simplest path that fits. Put the approval and stop decisions in an enforceable control.**

## Common traps

A prompt to “ask first” or a claim that the job is done leaves the decision with the same agent.

## What would break without this rule?

An unapproved action can happen or a loop can keep running without delivering the needed result.

## Watch Out — The file agent tested only in a scratch directory

A sandbox demonstration did not cover the customer's permissions and file boundaries. Carry those constraints into the deployment checks and verify the gate where the edit takes effect.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Changing steps on open-ended tasks |
| Adds cost or complexity | More runtime responsibility, testing, and approval design |
| Use a different approach | Use a workflow for known inputs and steps |

## Decision table

| Situation | Choose | Verification |
| --- | --- | --- |
| Known steps and audit records | Workflow | Record each step and enforce action gates |
| Open-ended discovery | Bounded agent | Check available tools, context, turn limit, and actual result |
| Routine and exceptional inputs | Code routes between both | Use the request type that already exists |

<!-- plain -->

## What it is

A workflow is a fixed recipe. An agent is a helper who chooses the next step when the path is unclear.

## Why it matters

Let a recipe handle predictable work. Give a helper room to investigate unusual cases within limits.

## How it works

For a custom loop, your app runs each step and checks when to stop. The Claude Agent SDK gives your program a ready-made way to run those steps in an environment you operate. With Claude Managed Agents, Anthropic runs the workspace. Check where the business allows the job and its data to go. If several helpers can work separately, have one coordinator assign each a short brief and check their work before putting it together. Limit repeated work and get a person's release before a risky action.

## Tiny example

The pay program follows four known steps. Claude flags an exception. A person presses release.

## Key rules

**Put the hold where the real action happens.**

## Common traps

A note asking Claude to request approval leaves it in charge of deciding whether a reply counted.

## What would break without this rule?

A question in an email can be mistaken for permission to send money.

## Watch Out — The file agent tested only in a scratch directory

A safe practice room taught little about which doors were open in the real building. Test the boundary the agent will actually use.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | An investigation where the next clue determines the route |
| Adds cost or complexity | The helper needs limits, tools, and supervision at risky steps |
| Use a different approach | Follow a checklist when every step is already known |

## Decision table

| Situation | Choose | Verification |
| --- | --- | --- |
| Known steps and audit records | Workflow | Record each step and enforce action gates |
| Open-ended discovery | Bounded agent | Check available tools, context, turn limit, and actual result |
| Routine and exceptional inputs | Code routes between both | Use the request type that already exists |
