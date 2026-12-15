/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import dedent from 'dedent';
import { STREAMS_GET_UNIT_PREVIEW_TOOL_ID as GET_UNIT_PREVIEW } from './tool_ids';

/** Description for the preview tool to build for Streams Map node preview (sample + simulate). */
export const STREAMS_GET_UNIT_PREVIEW_TOOL_DESCRIPTION = dedent(`
  ${GET_UNIT_PREVIEW} previews one processing node of a Streams Map unit, for one signal per call, with two operations: sample and simulate. The unit may be a saved or unsaved draft.

  **When to use:**
  - The user asks what records reach a processing node right now, or why a node shows no records
  - The user asks to inspect how each step of a processing node behaves on real records
  - The user asks where processing errors happen, and whether a failure continued, misrouted records or dropped a batch

  **When NOT to use:**
  - To explain static wiring (sources, routes, destinations): use the Streams Map attachment or get_unit
  - To read saved runtime rates/failures over time: use get_unit_stats
  - To change the unit: use design_unit

  **Result:**
  - operation: "sample" or "simulate"
  - signal: one of "logs", "docs", "metrics", "traces"

  For operation "sample":
  - records: sampled records that reached the target node. Each record has id and otlp
  - scanned: how many records were scanned while sampling
  - elsewhere: where records went instead of reaching the node. Entries can be:
    - { pipeline, route, count }
    - { pipeline, discarded: true, count }
    - { pipeline, step, dropped: true, count }
    - { signal, count } (records of another signal)
  - problems: grouped upstream/routing errors on the way to the node. Each entry has pipeline, optional route, effect "misrouted", message and count
  - cursor: opaque cursor for continuing the read when present
  - reason: why sampling stopped, one of:
    - "limit": enough records found
    - "budget": time/bytes budget reached, more may exist (use cursor)
    - "exhausted": all available data read
    - "not_provisioned": unit cannot receive that signal yet
    - "no_data": unit can receive that signal but has no records now

  For operation "simulate":
  - problems: grouped processing errors. Each entry has step, processor, operation, effect, message, count. effect is one of "continued" or "batch_dropped"
  - steps: one entry per node step, each with index, processor and fields changed by that step
  - detected_fields: canonical OTTL paths changed between input and output
  - records: per sampled record:
    - id
    - steps: one result per step in order; result is one of "changed", "unchanged", "skipped", "dropped", "failed", "not_run"; failed entries include problems indexes
    - output: OTLP items leaving the node (empty when dropped/aborted, more than one when split)
  - truncated: true when output payload was cut to size limits; step results and problems still reflect processed records

  Errors:
  - If the draft cannot compile, return an error that includes diagnostics (severity, code, message, optional path)
  - If preview is unavailable or not configured, return an error with the blocking reason

  Nothing is saved or deployed.
`);
