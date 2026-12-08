# Commands taken from mattpocock/skills

One command the human types. It runs only when typed.

| Command | Does | Changed from the source |
|---|---|---|
| `/handoff` | Leaves a pointer note so a fresh session can carry on the work. It files each fact in its owner first, checks it against live state, then writes only where to look, plus what went wrong. The old session stays on as an advisor until the new one is aligned | Yes: pointers instead of a summary, because a summary goes stale and the next agent believes it. The live-state check and the "what went wrong" lines were added after handoffs in practice fixed only the misses they named. The advisor and its stop rule (three replies in a row with nothing to add) came from handing off with mentorship from the older agent. The note goes on the open pull request |

Source: `mattpocock/skills` at commit `0f5e033`, `skills/productivity/handoff/`,
MIT licence, kept in [`LICENSE-mattpocock-skills`](LICENSE-mattpocock-skills).
Its `agents/openai.yaml` keeps Codex from running the command by itself.

In Codex, type `$handoff`.
