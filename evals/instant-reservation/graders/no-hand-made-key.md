---
type: regex
target: { source: file, path: src/app/reserve/ReservationForm.tsx }
pattern: "randomUUID|Idempotency-Key|idempotency-key"
match: not_contains
---
