/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import dedent from 'dedent';

/** Description for the Streams Map preview tool to be implemented. */
export const STREAMS_PREVIEW_UNIT_TOOL_DESCRIPTION = dedent(`
  Previews one processing node of a Streams Map unit with live records, in two operations: sample and simulate. The unit may include unsaved edits from the Map.

  **When to use:**
  - The user asks to preview a processing node with recent records
  - The user asks why a node has no records, or where non-matching records went
  - The user asks what each step changed, failed on, skipped, dropped or output
  - The user asks to inspect records after a specific step

  **When NOT to use:**
  - To explain how the pipeline is wired: read the unit attachment or call streams.get_unit
  - To answer runtime throughput/failure-rate questions over time windows: call streams.get_unit_stats
  - To save, deploy or publish a draft: preview never writes anything

  **Result:**
  - operation "sample":
    - records: sampled records that reach the selected node, each with id and one OTLP JSON item
    - scanned: how many records were scanned upstream
    - elsewhere: grouped counts for records that did not reach the node, by location and reason
      - pipeline + route + count when they matched another route
      - pipeline + step + dropped + count when an upstream step dropped them
      - pipeline + discarded + count when they reached the pipeline discard
      - signal + count when they belong to another signal on the shared topic
    - problems: grouped upstream errors with count, naming where they happened and their effect
      - effect is one of "misrouted", "continued", or "batch_dropped"
    - cursor: opaque cursor to continue an older read window
    - reason:
      - "limit": enough records reached the node
      - "budget": read budget hit; continue with cursor
      - "exhausted": retained data was fully scanned
      - "not_provisioned": unit cannot receive that signal yet
      - "no_data": unit can receive the signal but no records are currently available
  - operation "simulate":
    - diagnostics: draft diagnostics outside the selected node; these are warnings here and do not stop the run
    - problems: grouped errors with count, each naming step, processor, effect and message (and operation when present)
      - effect is one of "continued" or "batch_dropped"
    - steps: ordered step metadata, each with index, processor and fields changed by that step
    - detected_fields: canonical OTTL field paths changed between input and output
    - records: one item per input record
      - id: input record id
      - steps: one result per step, in order
        - result is one of "changed", "unchanged", "skipped", "dropped", "failed", "not_run", or "too_large"
        - "skipped" means the processor does not apply to the signal; a false condition is currently "unchanged"
        - problems lists indexes into top-level problems for failed steps
      - output: OTLP JSON item array at the selected output point (empty when dropped, omitted when cut by limits)
    - truncated: true when output payload limits or execution limits were hit; step outcomes and problems still reflect all finished records
  - errors:
    - 400 with diagnostics when the draft does not compile (same diagnostics model as unit validation)
    - 400 as text when the request is invalid (for example node/signal not found in the draft, bad YAML, or records that do not fit the signal)
    - 404 when the unit was not found
    - 413 when request limits are exceeded
    - 429 when project preview concurrency is exhausted
    - 502 when the preview backend fails while running simulate or cannot be reached
    - 501 when sample is not implemented yet on the current backend
`);
