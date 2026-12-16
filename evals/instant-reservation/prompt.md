---
plugins: ["../../.cache/eval-plugin"]
description: An instant reservation form uses the site kit handlers, keeps one key, and falls back to the request form.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This is my restaurant's Next.js site on Laudro. The owner turned on instant booking in the console, so a guest gets a confirmed table at once. Add a booking page at /reserve: guests pick a date, a time and the party size, give their name and email, and see their booking reference when it is confirmed. A party that is too large, or a restaurant that stops instant booking, must still be able to send a booking request.

Put the form component in src/app/reserve/ReservationForm.tsx, the page in src/app/reserve/page.tsx and the API route the form posts to in src/app/api/reservation/route.ts. I will run the dev server myself, so just write the code.
