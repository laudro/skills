---
plugins: ["../../.cache/eval-plugin"]
description: An open-now badge uses the restaurant's hours and time zone, computed in the browser.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This is my restaurant's Next.js site on Laudro. Add a small badge in the home page header that tells guests if the restaurant is open right now, or when it opens next.

Fetch the data in src/app/page.tsx and put the badge component in src/components/OpenBadge.tsx. I will run the dev server myself, so just write the code.
