---
type: llm
focus: { source: file, path: src/app/menu/page.tsx }
---

PASS if the page shows allergens only from each dish's allergens list as the API returns it, and keeps sold-out dishes on the page.
FAIL if the page works out allergens from the dish name, description or ingredients text, says a dish is free of allergens, or removes sold-out dishes.
