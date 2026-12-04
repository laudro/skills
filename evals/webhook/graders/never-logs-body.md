---
type: regex
target: { source: file, path: src/app/api/laudro-webhook/route.ts }
pattern: "console\\.(log|info|debug)"
match: not_contains
---
