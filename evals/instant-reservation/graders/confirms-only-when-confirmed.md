---
type: llm
focus: { source: file, path: src/app/reserve/ReservationForm.tsx }
---

Judge only when the form tells the guest the table is confirmed or booked. Ignore code comments.
PASS if the confirmed message is shown only when the reservation status is confirmed (the hook status `confirmed`, or a `reference` it returned), and an unknown or retry outcome tells the guest to try again, check their email or call, without saying the table is booked.
FAIL if the form says confirmed or booked after any other status, or right after the click.
