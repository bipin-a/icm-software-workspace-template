# Release pulse input

The [skill](../../.agents/skills/release-pulse/SKILL.md) builds one snapshot
from a UTF-8 JSON object. See the [worked example](test/fixtures/release-pulse.json).
Use plain text. Fields are required unless marked optional. Unknown fields,
empty strings and unresolved references stop generation. The command takes
an input and a new output filename. It leaves existing files alone.

## Release

- `release` names the release. `snapshot` gives the observed revision, time
  and limits. `rows` is a nonempty array in dependency order.
- `parts` is an array in display order. Each part has a unique `id`, a
  `name`, a column `group`, a `file` or actor label and two descriptions.
  `today` describes the observed role. `after` describes the intended role.
  Use identical text for unchanged parts. Use JSON null for absence in one
  view, for example a new component has null in `today`. Represent a file
  replacement with separate removed and proposed parts.

## Row

| Field | Meaning |
|---|---|
| `id`, `title` | Unique work ID and short outcome |
| `after` | Array of earlier row IDs, empty for independent work |
| `state`, `source` | Observed board column and evidence reference |
| `problem`, `chain` | Context and a nonempty array of events in order |
| `cause`, `fix`, `check` | Why it happens, what changes and the observable result |
| `unknowns` | Array of gaps, empty when none are known |
| `ways`, `pick` | Optional pair. Three distinct objects with `option` and `cost`. The pick has a matching `option` and a `why`. |
| `ladder` | Required for each open call. Omit when there is no call. Requires ways and pick. |
| `trace` | Optional code map and paths |

The [decision ladder](../../.agents/skills/decision-ladder/SKILL.md) supplies
the presentation rules. Its remaining text fields are `stakes`, `waiting`,
`undo`, `prior`, `people`, `scope` and `question`. State both boundaries of
the answer in scope. The question opens the ladder from Needs you.

## Trace

Use part IDs for `cause`, `fix` and `visible`. A part can play several roles.
List other affected IDs in `also`. Each named part must appear in at least
one sequence. The map combines the connections for the selected time across
all rows. Select a row to highlight its connections.

Each entry in the nonempty `paths` array has a `when` of `today` or `after`,
a `kind` of `normal`, `failure` or `alternative`, a short `label` describing
the condition and nonempty `steps`. Write each branch as a complete path.
A step is an array of sender ID, receiver ID and message, in that order.
Use distinct participants present in that view. After the first message,
the sender must already have participated. Show calls and replies separately.
