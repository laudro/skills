---
plugins: ["../../.cache/eval-plugin"]
description: Content changes reach the site through the signed content.updated webhook.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This is my restaurant's Next.js site on Laudro. When staff change the menu in Laudro, the site should show it within seconds, not after the cache runs out. Set that up, with the route in src/app/api/laudro-webhook/route.ts. I will run the dev server myself, so just write the code.
