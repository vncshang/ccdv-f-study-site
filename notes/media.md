# Images, PDFs and file references

<!-- exam -->

## What it is

Messages can carry image and document blocks. Source choices include inline base64, a reachable URL, or a Files API reference where supported.

## Why it matters

Access, repeated payload size, token cost, and identification affect the choice.

## How it works

Fetch private content in the authorized backend and send supported data. Keep stored file IDs in sync with deletes. Label each image or document with its role, and measure real input size.

## Tiny example

Put “Image 1: north field” immediately before the first photo.

## Key rules

**Keep credentials out of URLs and prompts. Confirm support for reference types in each endpoint, including token counting.**

## Common traps

An unreachable private URL or stale file ID will not recover through retries alone.

## What would break without this rule?

The request can fail or Claude can mix up which image showed which evidence.

## Decision table

| Source | Good fit | Check |
| --- | --- | --- |
| Inline base64 | A one-time file | Larger request and supported file type |
| URL | The service can reach the file | Permissions and supported source type |
| Files API reference | Reused uploaded material | Retention and whether the endpoint accepts the reference |

<!-- plain -->

## What it is

Claude can read photos and pages when the app sends them in a form the service can open.

## Why it matters

A street address behind a locked door is no use unless the receiver is allowed in.

## How it works

Have the company's own program fetch the private file, then send its content or a valid upload ticket. Label every photo beside the picture.

## Tiny example

Write “north field” above the first photo and “south field” above the second.

## Key rules

**Label each attachment and keep private access passes in the company's program.**

## Common traps

An expired claim ticket cannot bring back a deleted file.

## What would break without this rule?

The upload may fail, or the right description may be attached to the wrong photo.

## Decision table

| Source | Good fit | Check |
| --- | --- | --- |
| Inline base64 | A one-time file | Larger request and supported file type |
| URL | The service can reach the file | Permissions and supported source type |
| Files API reference | Reused uploaded material | Retention and whether the endpoint accepts the reference |
