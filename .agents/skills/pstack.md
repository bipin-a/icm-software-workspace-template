# Commands taken from pstack

Two commands the human types. Neither runs unless typed.

| Command | Does | Changed from pstack |
|---|---|---|
| `/bro` | Redoes the last message in the repository [voice](../../_shared/voice.md) and the glossary's words | Yes: rewritten. Only the name and the idea are pstack's |
| `/ketchup` | Catches the human up since their last message under three headings: where we are, how we got here and why, and where we're going next, which leads with every call waiting on them | Yes: the three headings, the repository voice, and the briefs' Open questions |

Why they are here: in the workspace this template grew from, dense replies and
losing the thread were the most common reasons the human had to step in
(about 5 `/bro` and 2 `/ketchup` per 100 typed messages in the week of
2026-11-26). Each use also marks a moment the harness didn't hold, so their
rate over time is a rough measure of drift.

Source: `backnotprop/pstack` at commit `3d02484` (version 0.15.49), MIT licence,
kept in [`LICENSE-pstack`](LICENSE-pstack). Each `agents/openai.yaml` keeps
Codex from running the command by itself.

In Codex, type `$bro` or `$ketchup`.
