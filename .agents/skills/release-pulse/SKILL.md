---
name: release-pulse
description: "Use on explicit /release-pulse requests to show release work, open decisions and how the code works."
disable-model-invocation: true
---

# Release pulse

Build a local, read-only snapshot for one release. Read the selected brief
or chat, work items, code and evidence at their owners. Keep existing release
names and work IDs. Resolve unclear scope before grouping work.

1. Prepare temporary JSON following the [worked example](../../../tools/icm/test/fixtures/release-pulse.json).
   Put the revision, observation time and limits in `snapshot`. Use one row
   per outcome in dependency order. In `after`, list earlier row IDs.
   Give each row a source reference, observed state and observable check.
   Include `question` only for an unresolved human decision. Keep deployment
   separate from merge.
2. For a row that benefits from a diagram, trace one concrete input to the
   result. Define each participant in `parts` as
   `[name, responsibility, file or actor]`. List participants in reading
   order in `map`. Mark the part that changes in `change`. Each step is
   `[sender, receiver, message]`. Include replies and important failure paths.
   Label proposed steps. If the trace is unknown, state the gap and omit
   map, change and steps together.
3. From the repository root, substitute the temporary input for the example.
   Use a fresh output path. Keep private data out.

```sh
mkdir -p .icm
node tools/icm/release-pulse.mjs tools/icm/test/fixtures/release-pulse.json > .icm/release-pulse.html
```

4. Open the HTML. Check row order, outstanding calls, paths, arrow direction
   and outcomes against the sources. Share the local link and any gaps.
   Rebuild from the owners when evidence changes. Never edit the output or
   commit a status copy. The snapshot grants no release authority.
