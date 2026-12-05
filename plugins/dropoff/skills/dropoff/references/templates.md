# Templates

## Report

Print in this order.

1. Scope line: `Dropoff scope: web, React with react-router - 11 files read`. List the files read after it, one per line. Then the first value: `First value (given by the owner): <one sentence>`, or `First value (assumed, not confirmed): <one sentence>`. Then `Platform: <web, ios, android or mobile>`.
2. Path map: one table, one row per step from entry to the first-value action, then the counts line.
3. Findings: required first, then recommended; within a group by id.
4. Ask the owner: facts that live in the owner's head.
5. Not reported: checks that ran and found nothing worth listing, and checks that could not run or are not covered on the platform, each with its reason. Optional when empty.
6. Summary line.

### Path map

```text
| # | Step | Where | Required inputs | Gate |
|---|---|---|---|---|
| 1 | Landing: Get started leads to sign-up | `src/pages/Landing.tsx:8` (`<Link to="/signup">`) | - | - |
| 2 | Sign-up form | `src/pages/SignUp.tsx:38` (`<form onSubmit={submit}>`) | 8: email, confirm email, username, ... | account creation |
```

- One row per screen or route the user must pass, in order. The last row is always the first-value action, with its own row even when it happens on the first screen the user reaches; its Gate is `-` and its inputs are not counted. A tour or setup that pages through several screens is one row; say how many screens in the Step cell.
- Where: `file:line` of the code that renders or enforces the step, then the quoted code in brackets, as in the example. The quoted code must be on that line.
- Required inputs: `N: name, name` for the inputs the user must fill to leave this step, or `-`. Count an input once when a form, a schema and a server check all require it. The input of the first-value action itself is not counted.
- Gate: `-` or one or more of: `account creation`, `email verification`, `tour`, `mandatory profile`, `permission prompt (<what>)`, `paywall`, `rating prompt`, `other (<what>)`, separated by `; `.
- Counts line: `Counts: <s> steps, <f> required fields, <g> gates before first value.` `<s>` is the number of rows, `<f>` is the sum of the `N` values, `<g>` is the number of gates listed in every row.

### Finding block

```text
### DRP-007  required  src/pages/SignUp.tsx:46
- Anchor: `onPaste={(e) => e.preventDefault()}`
- Source: sources.md#DRP-007
- Evidence: `src/pages/SignUp.tsx:46` (`onPaste={(e) => e.preventDefault()}`), `src/pages/SignUp.tsx:48` (`onPaste={(e) => e.preventDefault()}`)
- Why: both password inputs cancel paste, so a password manager's copied value cannot be entered. Quote: "Allow users to paste into the username, password, and MFA fields."
- Fix: delete both `onPaste` handlers.
```

- One block per rule id. Cite every project line for that rule in `Evidence`, each as `file:line` followed by the quoted code in brackets. List the evidence in the order the rule's `Evidence lines` entry in `rules.md` names. The lines of a `+` name go by file path in plain text order (`src/Gate.tsx` before `src/pages/Login.tsx`), then by line number. The heading carries the first evidence line, and `Anchor` is that line's quoted code.
- Why: what it costs the user, then, if the rule has a `Reach:` line in `rules.md`, `Reach:` and that sentence copied as it stands, then `Quote:` and a short quote copied from that rule's entry in `sources.md`. The quote must come from a source line whose `reach` covers the project's platform. When no line covers it, or only part of the rule is covered, raise no finding for that part and list it under "Not reported" as `not checked on <platform>`.
- Fix: the smallest change to the code, not a redesign.

### Ask the owner

One line per question, each starting with the rule id it belongs to: `- DRP-003: Which of username, phone, company and date of birth does the product use before the first task?` Only the eight rules that have an `Ask:` line in `rules.md` print one. When the code shows the rule's condition, raise the finding and print the Ask line too; when the code cannot show it, print the Ask line only. A rule without an `Ask:` line never prints one.

### Summary

`Dropoff: <r> required, <c> recommended, <o> to confirm. Path: <s> steps, <f> required fields, <g> gates before first value. Read-only; nothing was run or changed. A reading of the code, not a prediction of conversion.`

`<r>` and `<c>` count finding blocks by severity. `<o>` counts the lines under "Ask the owner". With no findings, print `Dropoff: no findings in scope.` followed by the path counts and the not-checked list.

## Asking for the first value

When the user has not named it, ask once, in these words, and wait:

`What is the first moment a new user gets value from this app? One sentence, for example "they create a first project" or "they see their first report".`

If no answer can be had, name the nearest moment visible in the code, print it as `First value (assumed, not confirmed)`, and for every rule that depends on it print the Ask line only, with no finding. The rules that depend on the first value are listed in `rules.md` (DRP-001, DRP-002, DRP-003, DRP-012, DRP-013, DRP-014, DRP-018); all others are raised as usual.
