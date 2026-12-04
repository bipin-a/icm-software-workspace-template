# Learning rules

Apply earned learning to the owner that produced the recurring problem. A lesson
is evidence, not a second policy store, and does not delay incident recovery.

| What changed | Owner |
|---|---|
| Product behavior or technical choice | Living brief or its linked decision owner |
| Durable shared architecture rationale | Earned shared ADR, linked by affected Projects |
| Missing workflow step or context | Working contract or routing file |
| Repeated artifact-shape problem | Optional template |
| Durable cross-Project preference | Human-reviewed shared principle |
| Missing class of proof | Testing or review rules |
| Future direction outside accepted work | Roadmap |

Correct the source only when evidence supports recurrence and the human reviews
new lasting guidance. If clear instructions were ignored once, do not duplicate
them. Explain the outcome, limits, and conditions that would invalidate a lesson.
Keep the evidence in the existing PR unless a separate record earns its place.

## Drift records

When an agent misses something it should have done, start your next message
with `drift:`, an optional one-word category, and an optional note. The first
word after `drift:` is always the category, so start the note on the second
word:

```text
drift: ask built the prototype without asking for UI draft input
```

Do not type `!drift`. Claude Code runs a line that starts with `!` as a shell
command, so the hook never sees it.

The hook ([`drift-hook.mjs`](../../../tools/icm/drift-hook.mjs)) runs on every
prompt in Claude Code, Codex and Gemini CLI. It ignores other messages, and the
message still reaches the agent. For each `drift:` it saves the time, category,
note, branch and commit, plus a copy of the conversation so far, and tells the
agent the session's count.

Records go to `.icm/drift/<session>.json` in the main checkout, including from
worktree sessions, so they outlive the worktree. They are git-ignored and stay
on that computer. A repeated category across sessions is evidence of
recurrence for the rules above; one record is not.

Using the count: the first time, correct the agent; the same drift again in
one session, hand off to a fresh one; the same category in fresh sessions, fix
the instructions, task or tools at their owner.
