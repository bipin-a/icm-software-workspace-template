---
name: decision-ladder
description: "Lay out one pending decision as a 12-part ladder the human can answer from the reply alone. Pass lite for the human-call card instead. Use for /decision-ladder."
argument-hint: "Which decision? Add lite for the human-call card."
disable-model-invocation: true
---

Take the decision the human names, or else the most consequential call waiting
on them in this chat, and lay it out so they can decide from your reply alone.
Why: a call that arrives as a bare line or a dense card can't be answered
without digging. The [human-call](../human-call/SKILL.md) skill's shorter card
is the default; this is the full version, on request.

Follow the repository [voice](../../../_shared/voice.md). Before you write,
check each fact against its owner this session. Keep each part short, and say
in a few words when a part doesn't apply.

1. **Context:** what this is about, in one or two sentences.
2. **How it came up:** the story, briefly.
3. **Why it matters:** what it changes for users or the project.
4. **What a good answer looks like:** the outcome wanted, whichever option wins.
5. **Options, each with its cost,** including the smallest one that meets the need.
6. **Your pick and why,** and what it gives up.
7. **What's waiting on it,** and whether waiting costs more than time.
8. **Can it be undone?**
9. **What it touches that's already decided,** so no earlier decision is
   reversed without the human knowing.
10. **How we know:** the evidence behind each claim, and where it came from.
11. **Who else has a say,** if anyone.
12. **A picture where it helps:** a screenshot or a small diagram. Leave it out
    when words are clearer.

End with one direct question the human can answer without opening another
file, and say what the answer authorizes and what stays outside it.

**Lite:** if the human passed `lite`, give the human-call skill's card instead,
as its "Present one answerable call" section describes. Why: one short format
has one owner, so the two can't drift apart.

One decision per ladder. If several wait, give the most consequential one and
list the others in one line each at the end.
