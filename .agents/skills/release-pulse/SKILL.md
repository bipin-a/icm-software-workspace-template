---
name: release-pulse
description: "Use on explicit /release-pulse requests to show release work, open decisions and how the code works."
disable-model-invocation: true
---

# Release pulse

Build a local, read-only snapshot for one release. Resolve unclear scope
first. Read the selected brief or chat, work items, revision and deployment
evidence at their owners. Keep existing names and IDs. Separate merge from
deployment and proposals from observed behavior.

1. Prepare temporary JSON using the [input contract](../../../tools/icm/release-pulse.md)
   and [fictional example](../../../tools/icm/test/fixtures/release-pulse.json).
   Follow each problem from trigger to user-visible result. Check prerequisites,
   shared code and unknowns. Leave unverified paths out and state the gap.
2. For each open decision, use the [decision ladder](../decision-ladder/SKILL.md)
   and its [human-call owner](../human-call/SKILL.md#present-one-answerable-call).
   Reuse the row's context, chain, check, evidence, options and diagrams.
   A recommendation is never an answer. If evidence cannot support three
   real options, surface the incomplete call in chat before generating a
   snapshot. Never silently omit a pending decision.
3. From the repository root, substitute the temporary input for the example
   and use a fresh output path. Keep private data out.

```sh
mkdir -p .icm
node tools/icm/release-pulse.mjs tools/icm/test/fixtures/release-pulse.json .icm/example.html
```

4. Open the file. Compare the table, graph and board with the work owner.
   Open each call from Needs you. Select a shared part's row ID and check
   both time views, message direction and failures against the code and plan.
   Share the local link and gaps. Regenerate from the owners after changes.
   Never edit the output or commit a status copy. This grants no release authority.
