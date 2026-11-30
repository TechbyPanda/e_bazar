---
description: Rewrite a message for a specific audience and tone (Slack, email, manager, client, PR comment)
argument-hint: <audience/tone> :: <text>
---
Request: $ARGUMENTS

The part before `::` is the audience and tone (e.g. "manager, short", "client, polite and clear",
"teammate on Slack", "PR comment, constructive"); the part after is my text. If there's no `::`, ask me
who it's for.

Rewrite it so it:
- leads with the point or the ask;
- fits the audience (no jargon for non-technical readers; specifics for engineers);
- keeps every fact, number and commitment from the original (don't invent or drop any);
- is as short as it can be while staying clear and polite.

Give the rewrite, then one line on what you changed and why. If something in my text is unclear or risky
to send (blame, vague deadline, missing ask), point it out.
