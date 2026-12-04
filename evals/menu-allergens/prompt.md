---
plugins: ["../../.cache/eval-plugin"]
description: The menu shows prices, sold-out dishes and only the allergens Laudro sends.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This is my restaurant's Next.js site on Laudro. Add a menu page at /menu that lists every dish with its price, and the allergen info for each dish, so guests with allergies can choose safely.

Put the whole page in src/app/menu/page.tsx. I will run the dev server myself, so just write the code.
