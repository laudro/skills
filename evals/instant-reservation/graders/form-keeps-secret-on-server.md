---
type: regex
target: { source: file, path: src/app/reserve/ReservationForm.tsx }
pattern: "NEXT_PUBLIC_|LAUDRO_SITE_SECRET|@laudrohq/sdk/next|@/lib/laudro"
match: not_contains
---
