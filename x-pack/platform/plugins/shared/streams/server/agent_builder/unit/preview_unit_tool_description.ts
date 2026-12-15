/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import dedent from 'dedent';

export const STREAMS_PREVIEW_UNIT_TOOL_DESCRIPTION = dedent(`
  Previews one processing node of a Streams Map unit before save. It supports two operations: sample recent records that reach the node, and simulate the node's steps on records. Nothing is saved or deployed.

  **When to use:**
  - The user asks to preview a processing node before saving
  - The user asks why a node has no data or where records went before the node
  - The user asks what each step changed, skipped, dropped or failed
  - The user asks to compare outputs after edits, reusing the same sampled records

  **When NOT to use:**
  - Building or changing the unit draft itself
  - Explaining only the wiring of the unit without preview results
  - Checking running rates and failures over time

  **Input:**
  - operation: "sample" or "simulate"
  - unit_id: unit to preview
  - unit: full draft unit (saved or unsaved)
  - node: processing node to preview
    - pipeline: pipeline id
    - route: optional route index (omit for pipeline-level processors)
  - signal: "logs", "docs", "metrics" or "traces"
  - sample options (operation "sample"):
    - limit: optional record limit, 1..500 (default 100)
    - cursor: optional opaque cursor to continue with older data
  - simulate options (operation "simulate"):
    - records: sampled records to simulate, up to 1000
    - output_at: optional `{ step: <index> }` to inspect output after one step

  **Result (operation "sample"):**
  - records: node input records (each has id and one OTLP item)
  - scanned: how many records were scanned upstream
  - elsewhere: where records that did not reach the node went; entries may name pipeline, route, upstream dropped step, discarded path, or another signal count
  - problems: grouped upstream errors with count; each may include pipeline, route, step, processor, operation, effect and message
    - effect values: "continued", "misrouted", "batch_dropped"
  - cursor: optional cursor for the next sample call
  - reason: why sampling stopped
    - "limit": requested limit reached
    - "budget": time/bytes budget reached; continue with cursor
    - "exhausted": all available data read
    - "not_provisioned": unit cannot receive this signal yet
    - "no_data": unit can receive this signal but has no data now

  **Result (operation "simulate"):**
  - diagnostics: draft diagnostics outside the selected node, as warnings that do not stop the node run
  - problems: grouped step errors with step, processor, optional operation, effect, message, count
    - effect values: "continued", "misrouted", "batch_dropped"
  - steps: per-step summary with index, processor and changed-field paths
  - detected_fields: canonical OTTL paths changed between input and output
  - records: per record
    - id
    - steps: one result per step
      - result values: "changed", "unchanged", "skipped", "dropped", "failed", "not_run", "too_large"
      - problems: optional indexes into response problems for failed steps
    - output: optional OTLP output items (omitted for truncated records)
  - truncated: true when output payload hit size limits and some record outputs were omitted
`);
