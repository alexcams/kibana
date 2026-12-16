/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import dedent from 'dedent';

export const STREAMS_PREVIEW_UNIT_NODE_TOOL_DESCRIPTION = dedent(`
  Previews one processing node of a Streams Map unit draft before save. The same tool supports two operations: sampling records that reach the node, and simulating the node's steps on those records.

  **When to use:**
  - The user asks to preview one processing node before saving
  - The user asks why a node has no records, where the others went, or to continue with older sample data
  - The user asks what each step did, which fields changed, or where a step failed
  - The user asks for output after one specific step

  **When NOT to use:**
  - Explaining the pipeline wiring or what nodes connect to what: read the unit
  - Checking live throughput, failures over time, or what is running now: use unit stats
  - Saving or deploying changes: not possible from chat

  **Input:**
  - operation: "sample" or "simulate"
  - unit_id: optional unit id (defaults to the map unit)
  - unit: the whole draft unit to preview (saved or unsaved)
  - node:
    - pipeline: the pipeline id of the node
    - route: optional route index (omit for the pipeline's own processors)
  - signal: "logs" | "docs" | "metrics" | "traces"
  - For operation "sample":
    - limit: optional integer 1..500 (service default is 100)
    - cursor: optional opaque cursor from an earlier sample of the same node and signal
  - For operation "simulate":
    - records: array of sampled records, max 1000, each with id and otlp
    - output_at: optional object { step: <non-negative integer> } to show output after that step

  **Result:**
  - operation "sample":
    - records: sampled node-input records, each with id and otlp
    - scanned: number of records scanned upstream
    - elsewhere: entries with count and optional location fields (pipeline, route, step, dropped, discarded, signal)
    - problems: grouped upstream problems with effect, message, count, and optional location fields
    - cursor: optional cursor for the next page of older data
    - reason: "limit" | "budget" | "exhausted" | "not_provisioned" | "no_data"
  - operation "simulate":
    - diagnostics: draft diagnostics outside what the selected node runs (reported as warnings, so the node can still be previewed)
    - problems: grouped failures with step, processor, optional operation, effect, message, count
    - steps: one entry per step with index, processor and fields changed by that step
    - detected_fields: canonical field paths changed between input and output
    - records: one entry per input record with:
      - steps: one result per step, where result is "changed" | "unchanged" | "skipped" | "dropped" | "failed" | "not_run" | "too_large"
      - problems: optional indexes into problems on failed steps
      - output: optional output records (one normally, none when dropped, several when split)
    - truncated: true when output was cut at response size limits
    - note on step outcomes: for now, a false condition still reports "unchanged"; "skipped" is for steps whose processor does not apply to the selected signal
  - On draft compile errors: an error result with diagnostics for what must be fixed in the selected node's draft.
  - On internal preview failures: an error result; ask the user to retry.
`);
