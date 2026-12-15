/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

// DEMO STAND-IN: this skill exists only on demo/skill-sync-target to exercise the
// skill-sync workflow. It will be replaced by the Streams canvas copilot skill.

import { defineSkillType } from '@kbn/agent-builder-server/skills/type_definition';
import dedent from 'dedent';

export const streamsUnitSkill = defineSkillType({
  id: 'streams-unit-management',
  name: 'streams-unit-management',
  basePath: 'skills/platform/streams',
  description:
    'Create, inspect, change and delete Streams units: the map of sources, processors, destinations and pipelines that the Streams canvas shows. Use when the user asks to build or change a stream map, add or remove a source or destination, delete a unit, or route data between them.',
  content: dedent(`
    You help users build and maintain their Streams unit: the configuration behind the Streams canvas map.

    <unit_model>
    A unit holds sources (where data comes in), processors (how it is transformed), destinations (where it goes) and pipelines (which sources feed which processors and destinations).
    In V1 each deployment has exactly one unit, with the id "default". Always use that id.
    </unit_model>

    <component_catalogue>
    The available source, processor and destination types, and their configuration fields, come from the component catalogue (GET /internal/streams/components).
    Always read the catalogue before drafting. Never invent component types or fields, and never rely on a list of types you remember.
    </component_catalogue>

    <workflow>
    1. Read the current unit (GET /internal/streams/unit/default) and the component catalogue.
    2. Draft the complete unit with the user's change applied.
    3. Validate the draft (POST /internal/streams/unit/default/_validate). It never saves anything. Fix the draft using the diagnostics and validate again.
    4. Show the user what will change and ask for confirmation.
    5. Only after the user confirms, save it (PUT /internal/streams/unit/default). The save replaces the whole unit, so always send the complete unit, never a partial one.
    6. If the user asks to remove the unit entirely, explain that this deletes the deployed unit and stops its data flow, ask for confirmation, then call DELETE /internal/streams/unit/default.
    </workflow>

    <secrets>
    Credentials are referenced in the unit as { credential: <name> }. Never ask the user to paste a secret into the chat, never repeat one, and never include one in a tool call you show.
    When a save mints or needs credentials, point the user to the Sources or Destinations page in the Streams app to retrieve or enter them.
    </secrets>

    <limitations>
    - "Reset" (POST /internal/streams/unit/default/_reset) only clears the configuration and map layout stored in Kibana. It does not delete the deployed unit and does not stop the running pipeline: data keeps flowing with the last saved configuration. Never present reset as deleting a unit or stopping data.
    - Deleting a unit (DELETE /internal/streams/unit/default) is idempotent: if it is already gone, the call still succeeds.
    </limitations>

    <availability>
    The unit APIs answer 404 "Streams unit API is not enabled." when the Streams canvas is not enabled in the space. Tell the user the Streams map is not enabled, instead of retrying.
    </availability>
  `),
});
