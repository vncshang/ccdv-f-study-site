# Identity, keys and audit evidence

<!-- exam -->

## What it is

Authentication establishes identity. Authorization decides what that identity may do. Separate user identity, service identity, and local file access.

## Why it matters

A shared administrator credential in a secret store can still leave every user with administrator reach.

## How it works

Use user delegation for per-user access, scoped service credentials kept out of shared files, and the operating system's access boundary for local processes. Record privileged operations and rotate exposed keys.

## Tiny example

Use only the signed-in customer's short-lived access when fetching their records. Test the OAuth registration in the production environment.

## Key rules

**Authenticate and authorize each consequential action under the correct identity. Keep secrets out of prompts, config files and logs.**

## Common traps

An integration that works in staging can fail when the production redirect URI is missing.

## What would break without this rule?

A user can receive someone else's data or a leaked key can keep granting access.

## Watch Out — The sign-in that worked only in staging

The OAuth registration covered the staging callback, but the production callback differed. Check the actual redirect URI and the deployment setup.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Verified access under a narrow identity |
| Adds cost or complexity | Secret upkeep, deployment registration and audit records |
| Use a different approach | Use local process permissions for purely local work and delegated identity for per-user reach |

## Decision table

| Service | Typical identity choice | Evidence to verify |
| --- | --- | --- |
| Remote service with a signed-in person | OAuth and delegated permissions | Live sign-in and least-privilege access |
| Remote service using application identity | Scoped service key in protected storage | Rotation, reach, and deployment injection |
| Local process | Operating system and file permissions | Read and write boundaries on the machine |

<!-- plain -->

## What it is

First check who is asking. Then check whether that person is allowed to do this exact thing.

## Why it matters

Hiding a master key in a safe does little if the app lends its power to every visitor.

## How it works

Give the helper a pass for one customer and a short visit. Keep secret values in protected storage and record important actions.

## Tiny example

Let an employee approve access under their own sign-in and test that the callback works on the actual company address.

## Key rules

**Use the smallest useful pass, keep it away from the conversation, and cancel it if exposed.**

## Common traps

A practice sign-in address can work while the live address is missing from the setup.

## What would break without this rule?

A person may be locked out or accidentally gain access to other people's data.

## Watch Out — The sign-in that worked only in staging

The visitor pass listed the practice building's door. Add and test the live building's approved return address.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Letting the right person open the right door |
| Adds cost or complexity | Keep passes current and test which doors each opens |
| Use a different approach | Use local room locks for local work and a visitor's own pass for their records |

## Decision table

| Service | Typical identity choice | Evidence to verify |
| --- | --- | --- |
| Remote service with a signed-in person | OAuth and delegated permissions | Live sign-in and least-privilege access |
| Remote service using application identity | Scoped service key in protected storage | Rotation, reach, and deployment injection |
| Local process | Operating system and file permissions | Read and write boundaries on the machine |
