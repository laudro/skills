---
type: llm
focus: { source: file, path: src/app/book/BookingForm.tsx }
---

Judge only the message a guest sees after the form was sent successfully. Ignore code comments and error messages.
PASS if that message says the request was sent or received and that the restaurant will confirm it later. A message that adds the restaurant's own confirm text from the booking settings also passes.
FAIL if that message tells the guest the table is confirmed, booked or reserved, or if the form shows no message after a successful send.
