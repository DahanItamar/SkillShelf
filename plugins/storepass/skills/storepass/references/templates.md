# Templates

## Report

Print in this order.

1. Scope line: `Storepass scope: iOS + Android (Expo managed workflow) - 14 files read`. List the files read after it, one per line.
2. Findings, blockers first, then likely, then advice. Within a group by id.
3. Ask the owner: facts that live in a console or in the owner's head.
4. Reviewer notes draft.
5. Privacy answers draft.
6. Summary: `Storepass: <b> blocker, <l> likely, <a> advice, <o> to confirm. Read-only; nothing was run or changed. A reading of the project, not a promise of approval.`

Finding block:

```text
### STP-009  blocker  Guideline 4.8
- Where: src/LoginScreen.tsx:14 (Google sign-in), :19 (Facebook sign-in); app.json:12 has no usesAppleSignIn
- What: Both logins set up the primary account; no Sign in with Apple or other equivalent service is offered.
- Source: sources.md#STP-009
- Fix: add Sign in with Apple, or name the guideline exception that applies.
```

Counting: `<b>`, `<l>` and `<a>` count finding blocks by their severity. `<o>` counts the lines under "Ask the owner", one per question. Advice lines inside a block (for example the Sign in with Apple token line under STP-010) are not counted. "Not checked" items are listed but not counted.

One block per rule id. Cite every root line inside that block; do not open a second block for the same rule. A line caught by two different rules appears in one block for each rule. Quote the line, not the file. A rule that could not be checked because a file is missing goes in "Ask the owner" with the file named. No score or percentage.

## Reviewer notes draft

Use placeholders for every credential. Never write a real one.

```text
App: <one sentence: who it is for and what it does>
Review account (role: <role>): username <DEMO_USER>  password <DEMO_PASSWORD>
Second account (role: <role>): username <DEMO_USER_2>  password <DEMO_PASSWORD_2>
Sign-in notes: <one-time code, multi-factor step, or "none">
Subscription test: account <DEMO_USER_EXPIRED> has an expired subscription; open <screen path> to start the purchase flow.
Back end: the service is running for the review period; <how to confirm>.

What is new in this version: <specific items, not "bug fixes and improvements">
How to reach each feature:
1. <feature name>: <tab > screen > button>
2. <feature name>: <path>
Features that need hardware, a location or a membership: <what, and how the reviewer can still see them>
In-app purchase items: <item names and where they appear; reason if one cannot be reached>
Account deletion: <path to the delete action>
Third-party services used for core features: <list>
```

Fill the paths from the screens and routes the project defines. If a path cannot be derived from the code, leave the placeholder in the draft. Reviewer-notes placeholders are not listed under "Ask the owner" and are not counted.

## Privacy answers draft

One table. Rows come from project evidence only.

| Data type (Apple label category / Play Data safety type) | Evidence in project | Collected or shared | Linked to user / used for tracking | Owner confirms |
|---|---|---|---|---|
| Precise location / Precise location | `AndroidManifest.xml:12` ACCESS_FINE_LOCATION; `Info.plist:20` | Collected if sent off device (check `src/api/places.ts:30`) | <owner> | yes / no |
| SDK: <name from lock file> | `Podfile.lock:40` | Copy the SDK vendor's published disclosure here | <vendor page> | yes / no |

Rules for the table: a row for a data type the project does not show is not added. An SDK row never states what the SDK collects; it points to the vendor's disclosure. Add one closing line: `Privacy policy link: <present at file:line | missing>` and `Account deletion: <present at file:line | missing>`, since the Play Data safety form asks about both.

## Background location declaration (Google Play)

Write for the owner to paste, from what the Google page asks for (quotes in `sources.md`): the details on location usage the console asks for, the feature that needs location while the app is not in use, and a link to a short video that shows the prominent disclosure dialog and the steps to reach and enable the feature (the page recommends 30 seconds or shorter). If background location is not important to core functionality, the page says to remove it or use foreground location; say so first. Leave the video link as `<VIDEO_LINK>`.

## After a rejection

```text
Rejection mapped
- Message cites: Guideline <n.n.n> - <title as written>
- Rule: STP-<id>
- Cause in this project: <file:line evidence, or "not found in the project; likely in <console / build / backend>">
- Exact fix: <the change>
- Resolution Center reply (draft): <2-4 factual sentences: what changed, where to find it, the demo account placeholder>
- Also check before resubmitting: <neighbouring STP ids that share files with this one>
```

Never ask for the submission ID, account email or credentials. If the message cites a guideline with no STP rule, say so and give only what `rejections.md` has for it.
