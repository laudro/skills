# @laudrohq/skill

## 0.3.0

### Minor Changes

- 837b8e5: The skill teaches instant reservations next to booking requests: when `instantFor` allows it, the site kit handlers and hook, one idempotency key per attempt, `slot_taken` alternatives, the request form as the fallback, and no resubmit with a new key after an unknown outcome. It names `laudro reservations check`.

## 0.2.0

### Minor Changes

- 43073bf: The skill names `laudro demo flip`, which marks a demo dish sold out (or on sale again) and refreshes your local site. CLI examples use the --json key names of CLI 0.3.0 and later.

## 0.1.4

### Patch Changes

- e8ac696: The booking requests reference says the API refuses a time between two booking-time steps (such as 18:07) with a 422 and the code `off_grid`.

## 0.1.3

### Patch Changes

- Opening hours: the "open now" example now works it out in the browser with `openStatus`, in a client component. The old example did it on the server, where a cached page can show an old state.

## 0.1.2

### Patch Changes

- ee14249: Fix the lunch week example: `langOf` comes from `@/lib/site-langs`, as in the `laudro init` template.

## 0.1.1

### Patch Changes

- 7702caf: Reword the references for outside developers: name the `laudro init` template instead of internal package names, and drop notes about Laudro's own servers and test setup.

## 0.1.0

### Minor Changes

- First public release of the Laudro agent skill as an npm package: `SKILL.md` and `references/`.
