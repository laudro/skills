---
plugins: ["../../.cache/eval-plugin"]
description: A guest booking form posts to the site's own route and never promises a table.
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

This is my restaurant's Next.js site on Laudro. Add a table booking page at /book: guests pick a date, a time and the party size, give their name and phone, and see a thank-you message after they send it.

Put the form component in src/app/book/BookingForm.tsx, the page in src/app/book/page.tsx and the API route the form posts to in src/app/api/booking/route.ts. I will run the dev server myself, so just write the code.
