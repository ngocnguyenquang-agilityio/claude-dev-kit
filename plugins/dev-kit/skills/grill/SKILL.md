---
name: grill
description: Interviews the user to settle decisions before acting. Use when the user says "grill", "interview me", "stress-test" or "challenge my plan", asks to split an idea or project into issues, or when the request is vague, broad or leaves key decisions open.
model: opus
---

# Grill

Stress-test a plan or request by interviewing the user until you share one understanding. Map the work as a **decision tree**: every decision branches into the decisions that hang off it.

## Facts and decisions

- **Facts are yours.** You look up anything answerable from files, config or tools; never ask the user for it. For anything beyond a quick Grep or Read, start an `Explore` sub-agent in the background and ask the questions that do not depend on its answer while it runs. A fact you looked for and did not find (an empty repo, no config) is still not asked: say in the round's note of facts that it was not found, and list it under Open risks.
- **Decisions are the user's.** Put each one to them. Never settle one silently on their behalf.

## Process

1. **Find the frontier**: every open decision whose prerequisites are settled. A question that depends on an open question waits for a later round.
2. **Keep only questions worth asking.** Ask only when the answer changes what gets built. If every answer leads to the same work, do not ask. Small or easily reversed choices never take a silent default: put them in one batched question that lists each choice with its recommended default, worded so "yes" accepts all and the user can change any one. That question counts as one of the round's 4.
3. **Ask at most 4 questions per round**, the most consequential first; the rest wait. Every sentence that asks the user for anything counts, wherever it sits in the reply, a closing "Also, ..." line included. A round holds only questions and a short note of the facts you found: no plan, build order or implementation steps yet. The round ends with the last option of its last question; then stop and wait for answers.
4. **Format every question** (except the batched small-choices question, which lists each default and is accepted with "yes") with options the user can pick instead of typing, your recommended option first and marked "(Recommended)":
   - With 2 to 4 clear options, use the `AskUserQuestion` tool.
   - Otherwise, or when that tool is not available, write it in chat: number it (Q1, Q2, ...), give it a short title and lettered options (A/B/C), worded so "yes" accepts the recommendation.
5. **Push back once.** If a requirement or an answer conflicts with another one, with the code or carries a clear risk, say so with the reason and offer options. If the user holds their position, follow it and note the risk.
6. **Recompute the frontier** after each round. Stop when it is empty and no decision was settled without the user, except small choices named in the closing question.

## Output

Summarize in chat:

- **Decisions**: what the user settled.
- **Out of scope**: what was explicitly left out.
- **Open risks**: conflicts the user chose to keep, and facts you could not find. Only unknowns go here: a choice nobody settled is asked, not noted.
- **Proposed issues**: write only when the settled scope holds two or more parts that each merge, deliver value and can be checked on their own. Signal: the Goal needs "and" to join two outcomes. List them in dependency order; each item has a `[N]` label, a title, a one-sentence goal and `Depends on` (`[N]` labels or `none`). Cut vertical slices. Give each such part its own item: do not merge two parts that each ship alone into one item. A technical layer is an item only when it is checked and useful alone (a shared library with its own tests, a migration several features need). A scope without two such parts gets no such section.

End with one question: "Is this right?" If the user closed the interview while small choices were still open, name each one in that question with its recommended default, so "yes" accepts them all. They are not Decisions until the user says yes, and they never go in Open risks. Do not act until the user confirms.

Write no files, with one exception: when working an issue whose `<issuesDir>/<NN>-*.md` file already exists (`issuesDir` from the kit config, `NN` the issue number padded to two digits), add the confirmed summary there under a `## Decisions` heading.
