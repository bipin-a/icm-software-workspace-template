---
name: handoff
description: "Leave a pointer note so a fresh agent can pick up the work. The note says where each fact lives, not what it says. Use for /handoff."
argument-hint: "What will the next session be used for?"
disable-model-invocation: true
---

Hand the work to a fresh agent with a pointer note: it says where to look, not
what is there. Why: a summary goes stale, and the next agent believes it.

1. **File each fact in its owner first.** A product or technical decision goes
   in the Project brief's section it settles, an open call in its
   `## Open questions`, and live state stays on GitHub. With no Project, the
   pull request owns it. A fact with no owner is a question for the human, not
   a line in the note.
2. **Check each fact against live state** before you point to it: the branch,
   the pull request, its checks. A note written from memory carries stale
   facts forward.
3. **Write pointers only.** Each line names a page and heading, a pull
   request, or a command. Don't copy what that page says. One exception: the
   human's words that the next step depends on, that live only in this chat,
   and that step 1 can't file yet, such as an answer still to confirm. Quote
   each in one sentence with its date; the leave-out rule below still applies.
   Why: their only owner is the transcript, and a pointer into it sends the
   next agent into the whole file. For example:

   ```text
   Where we are:    PR #68, waiting on Validate
   How we got here: the brief's Technical choices
   Next:            Validate on PR #68
   Skills:          /ketchup
   Human's words:   "Ship it once Validate passes" (2026-12-07)
   Advisor:         previous session <id> (message it); transcript <path>,
                    only to search for a quote, never to read whole;
                    ask it for an open review of each step until it
                    has nothing to add three times in a row
   Before relying:  check each pointer against live state
   ```

   Keep the last two lines. Why: a note can go stale between writing and
   reading, and the next agent believes it unless told to check; it won't
   read this skill, so the note carries the advisor rule.

4. **Add what went wrong,** if anything did: each miss this session that the
   next agent could repeat, in one line, with why it happened and where its
   fix lives. Guidance only prevents the misses it names, and a reason lets
   the next agent spot the same miss in a new form.
5. **Leave it on the open pull request** as a comment. With no pull request,
   save it to the computer's temporary folder (`$TMPDIR`, else `/tmp`;
   `%TEMP%` on Windows), not the workspace, and give its path.
6. **Stay on as the advisor.** Name this session in the note's `Advisor`
   line: its session id if your tool lets one session message another, and
   the path of its transcript in any case. After the note, answer the new
   agent's questions from what you know, and review openly: say what's wrong,
   missing or better done another way, and say "nothing to add" only when
   that is true. Give no orders, start no work, and
   pass on no approvals. Its reviews are advice, not the Validate review,
   since it helped shape the work. Why: a second agent giving orders makes two bosses,
   and an advisor that agrees to be polite teaches the new agent nothing.
   The advisor pattern comes from practice: the template's maintainer uses it
   when handing work from one agent to another.

Leave out keys, passwords and personal details.

If the human passed arguments, they say what the next session is for: point
"Next" there.

## Picking up a note that names an advisor

Check each pointer against live state before relying on it. Then, while you
start, tell the advisor your plan for each significant step in one or two
sentences and ask for an open review: what's wrong with it, what's missing,
what it would do instead. Don't ask it to check or confirm the plan. Why: a
request for a check invites a yes; an open question gets what it actually
thinks. Wait for its reply. Its answers are leads, not facts: check them as
you would a pointer.

Ask the advisor rather than read its transcript. When you need the human's
words and the advisor can't give them, or is archived, search the transcript
for them: with a helper agent if your tool has one, else with a text search
such as `grep`. Bring back only the quote and its date. Why: a long session's
transcript runs to megabytes, and reading it fills your context before the
work starts.

Stop the routine reviews after three replies in a row with nothing to add:
you are aligned. You can still ask it a specific question when you're stuck or
a choice depends on why something was done. Take orders and approvals only from
the human. The human archives the advisor when it's no longer useful.
