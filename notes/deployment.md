# Choose a platform and pin what ships

<!-- exam -->

## What it is

The platform decides feature access, identity, data boundaries, and version policies. A model alias can move, while a correctly pinned ID selects a tested snapshot.

## Why it matters

A platform switch or silent version change can break previously valid behavior. Feature parity varies by endpoint.

## How it works

Check the customer's existing platform and exact feature path. Pin the model and version prompts, tools and configuration together. Test and promote against the baseline.

## Tiny example

Use tested per-platform search features and run release checks against each actual supported endpoint.

## Key rules

**Pin the tested version and keep a rollback. Verify exact model ID conventions and platform feature support.**

## Common traps

A fake Bedrock endpoint recorded from first-party responses can hide real platform differences.

## What would break without this rule?

Production can fail after an upstream alias or platform-specific feature changes.

## Watch Out — The deployment that changed under an alias

An alias moved to a newer model and behavior changed without a release. Pin the tested snapshot, run the eval and promote intentionally.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | Compatible cloud requirements and reproducible release versions |
| Adds cost or complexity | Per-platform testing, feature differences and coordinating releases |
| Use a different approach | Use one platform if it fits all contracts and technical requirements |

## Decision table

| Course platform | Use when | Verify |
| --- | --- | --- |
| First-party Claude API | Direct Anthropic access fits the customer's requirements | Feature access, terms, and full model ID |
| Claude Platform on AWS | AWS account access with Anthropic terms and feature lifecycle fits | Inference boundary and Anthropic-operated processing |
| Claude in Amazon Bedrock | The supported Messages API path and configured AWS boundary fit | Exact endpoint feature parity and version support |
| Claude on Amazon Bedrock, legacy | An existing InvokeModel or Converse route must remain | ARN-based version format and feature differences |
| Google Vertex AI | Google Cloud identity and regional options suit the customer | Vertex model ID, region, and retirement rules |
| Third-party platform | Customer contracts or the wrapping product make that route appropriate | Hosting, identity, billing and data boundaries |

<!-- plain -->

## What it is

Choose where the helper works and record the exact edition you tested.

## Why it matters

A product name on a shelf can start pointing to a newer edition. Another building may also offer different tools.

## How it works

Use a service that fits the customer's rules. Test the real place the work runs, and write down the exact working edition.

## Tiny example

Keep the tested edition of the model and recipe, then update them in a small trial.

## Key rules

**Make changes on purpose and keep the previous working version available.**

## Common traps

A practice copy of one building's door won't describe the real latch in another.

## What would break without this rule?

An update that no one planned can break a working service.

## Watch Out — The deployment that changed under an alias

The label on the shelf stayed the same as the book changed edition. Put the edition number in the order.

## Trade-offs

| Situation | What to consider |
| --- | --- |
| Handles well | A known edition available in the right building |
| Adds cost or complexity | Different buildings have different equipment and paperwork |
| Use a different approach | Use one approved building when it serves every case |

## Decision table

| Course platform | Use when | Verify |
| --- | --- | --- |
| First-party Claude API | Direct Anthropic access fits the customer's requirements | Feature access, terms, and full model ID |
| Claude Platform on AWS | AWS account access with Anthropic terms and feature lifecycle fits | Inference boundary and Anthropic-operated processing |
| Claude in Amazon Bedrock | The supported Messages API path and configured AWS boundary fit | Exact endpoint feature parity and version support |
| Claude on Amazon Bedrock, legacy | An existing InvokeModel or Converse route must remain | ARN-based version format and feature differences |
| Google Vertex AI | Google Cloud identity and regional options suit the customer | Vertex model ID, region, and retirement rules |
| Third-party platform | Customer contracts or the wrapping product make that route appropriate | Hosting, identity, billing and data boundaries |
