# Expected report for examples/planted

Written by hand from reading the planted files. It is not a recorded model run. A real run can differ in wording and order. A run that misses a finding, adds one with no evidence, or changes a severity does not match.

Scope: web, React with react-router (Tidyboard, a task board) - 11 files read.
First value (given by the owner): a user creates their first task.
Platform: web.

Each heading is `id  severity  file:line`. The `Anchor` text must appear on that line, and so must every `file:line` followed by its anchor in brackets. Evidence is listed in the order the rule's `Evidence lines` names, and the heading is the first. Every quote comes from a source line whose reach covers the platform above.

## Path map

| # | Step | Where | Required inputs | Gate |
|---|---|---|---|---|
| 1 | Landing: Get started leads to sign-up | `src/pages/Landing.tsx:8` (`<Link to="/signup">`) | - | - |
| 2 | Sign-up form | `src/pages/SignUp.tsx:38` (`<form onSubmit={submit}>`) | 8: email, confirm email, username, password, confirm password, phone, company, date of birth | account creation |
| 3 | Email confirmation page | `src/Gate.tsx:7` (`session.emailVerified`) | - | email verification |
| 4 | Product tour, 6 slides | `src/pages/Welcome.tsx:4` (`const slides = [`) | - | tour |
| 5 | Workspace setup, 3 screens | `src/pages/Setup.tsx:7` (`useState(0)`) | 3: role, team size, colour theme | mandatory profile |
| 6 | First screen, no tasks yet | `src/pages/Board.tsx:36` (`No tasks yet.`) | - | permission prompt (notifications); permission prompt (location); rating prompt |
| 7 | First value: create a task with the n key | `src/pages/Board.tsx:14` (`event.key === "n"`) | - | - |

Counts: 7 steps, 11 required fields, 7 gates before first value. The first-value action's own input is not counted.

## Findings

### DRP-005  required  src/pages/SignUp.tsx:40
- Anchor: `id="email"`
- Source: sources.md#DRP-005
- Evidence: `src/pages/SignUp.tsx:40` (`id="email"`), `src/pages/SignUp.tsx:42` (`id="confirm-email"`), `src/pages/SignUp.tsx:44` (`id="username"`), `src/pages/SignUp.tsx:46` (`id="password"`), `src/pages/SignUp.tsx:48` (`id="confirm-password"`), `src/pages/SignUp.tsx:50` (`id="phone"`), `src/pages/SignUp.tsx:52` (`id="company"`), `src/pages/SignUp.tsx:54` (`id="birthdate"`)
- Why: none of the eight sign-up inputs carries an autocomplete token, so browsers and password managers cannot tell what they collect. WCAG 1.3.5 is a Level AA criterion. Quote: "The purpose of each input field collecting information about the user can be programmatically determined when:"
- Fix: add `autoComplete="email"` on lines 40 and 42, `"username"` on 44, `"new-password"` on 46 and 48, `"tel"` on 50, `"organization"` on 52 and `"bday"` on 54.

### DRP-007  required  src/pages/SignUp.tsx:46
- Anchor: `onPaste={(e) => e.preventDefault()}`
- Source: sources.md#DRP-007
- Evidence: `src/pages/SignUp.tsx:46` (`onPaste={(e) => e.preventDefault()}`), `src/pages/SignUp.tsx:48` (`onPaste={(e) => e.preventDefault()}`)
- Why: both password inputs cancel paste, so a password manager's copied value cannot be entered. Quote: "Allow users to paste into the username, password, and MFA fields."
- Fix: delete both `onPaste` handlers.

### DRP-008  required  src/pages/SignUp.tsx:5
- Anchor: `(?=.*[A-Z])`
- Source: sources.md#DRP-008
- Evidence: `src/pages/SignUp.tsx:5` (`(?=.*[A-Z])`), `src/pages/SignUp.tsx:46` (`maxLength={16}`)
- Why: the pattern requires an upper-case letter, a digit and a symbol and stops at 16 characters, so a long generated passphrase is refused. Quote: "There should be no password composition rules limiting the type of characters permitted."
- Fix: replace the pattern with a minimum-length check, remove `maxLength={16}` or raise it to at least 64.

### DRP-017  required  src/Gate.tsx:6
- Anchor: `session.expiresAt < Date.now()`
- Source: sources.md#DRP-017
- Evidence: `src/Gate.tsx:6` (`session.expiresAt < Date.now()`), `src/pages/Login.tsx:10` (`if (readSession()) return <Navigate to="/app" replace />`)
- Why: a user whose stored session has expired is sent from the app to sign-in, and sign-in sends anyone with a stored session straight back to the app, so neither page ever renders. Reach: RFC 9110 covers HTTP 3xx redirects and says a client should detect redirect loops; it does not cover redirects made by client-side router code. The severity rests on the path not being completable, not on the RFC. Quote: "A client SHOULD detect and intervene in cyclical redirections"
- Fix: in `Login.tsx` test the same condition as the gate (`session && session.expiresAt >= Date.now()`), or clear the stored session when the gate rejects it.

### DRP-001  recommended  src/Gate.tsx:6
- Anchor: `<Navigate to="/login" replace />`
- Source: sources.md#DRP-001
- Evidence: `src/Gate.tsx:6` (`<Navigate to="/login" replace />`), `src/pages/Landing.tsx:8` (`<Link to="/signup">`), `src/pages/Board.tsx:6` (`localStorage.getItem(KEY)`)
- Why: the board is behind sign-in and the landing page offers only an account or sign-in, yet tasks are kept in the browser's own storage, so nothing about the first task needs an identity. Reach: web.dev and the Nielsen Norman Group pages speak of sites and apps in general, Apple's page of apps and games, and Baymard's figure of online checkout. Quote: "Wherever possible you should avoid gating features behind login."
- Fix: render `Board` for a signed-out visitor and ask for an account on the first action that needs one, such as syncing.

### DRP-002  recommended  src/Gate.tsx:7
- Anchor: `session.emailVerified`
- Source: sources.md#DRP-002
- Evidence: `src/Gate.tsx:7` (`session.emailVerified`), `src/pages/VerifyEmail.tsx:21` (`You cannot use Tidyboard until you open it.`)
- Why: an unconfirmed user cannot reach the board at all, and one who cannot get the email is stuck. Reach: the one page is the GOV.UK Design System pattern, which says it is guidance for government teams that build online services; it is a design pattern, not a measured result for other apps. Quote: "In a blocking loop, the user cannot use the service until they've confirmed their email address."
- Fix: drop the `emailVerified` redirect from the gate, show a reminder on the board with a resend action, and keep the check only on actions that need a confirmed address.

### DRP-003  recommended  src/pages/SignUp.tsx:44
- Anchor: `id="username"`
- Source: sources.md#DRP-003
- Evidence: `src/pages/SignUp.tsx:44` (`id="username"`), `src/pages/SignUp.tsx:50` (`id="phone"`), `src/pages/SignUp.tsx:52` (`id="company"`), `src/pages/SignUp.tsx:54` (`id="birthdate"`)
- Why: username, phone, company and date of birth are required, and nothing before the first task reads them. Quote: "On sign-up, ask for as little as possible."
- Fix: remove the four inputs and their keys from `form`, or drop `required` and ask later.

### DRP-004  recommended  src/pages/SignUp.tsx:27
- Anchor: `form.email !== form.confirmEmail`
- Source: sources.md#DRP-004
- Evidence: `src/pages/SignUp.tsx:27` (`form.email !== form.confirmEmail`), `src/pages/SignUp.tsx:28` (`form.password !== form.confirmPassword`)
- Why: the form asks for the email address and the password twice and refuses to submit when they differ. Quote: "Some sites force users to enter emails or passwords twice."
- Fix: delete both repeat inputs and both comparisons; the email is confirmed by the link, and a wrong password leads to reset.

### DRP-006  recommended  src/pages/SignUp.tsx:40
- Anchor: `type="text"`
- Source: sources.md#DRP-006
- Evidence: `src/pages/SignUp.tsx:40` (`type="text"`), `src/pages/SignUp.tsx:42` (`type="text"`), `src/pages/SignUp.tsx:50` (`type="text"`)
- Why: the email, confirm email and phone inputs are plain text, so a phone shows the full keyboard and the browser cannot check the address. Quote: "You should also use the appropriate type attribute to provide the right keyboard on mobile"
- Fix: `type="email"` on lines 40 and 42 and `type="tel"` on line 50.

### DRP-009  recommended  src/pages/SignUp.tsx:29
- Anchor: `Password must be 8 to 16 characters`
- Source: sources.md#DRP-009
- Evidence: `src/pages/SignUp.tsx:29` (`Password must be 8 to 16 characters`)
- Why: the rules appear only in the message that follows a rejected submit, so a user learns them one failure late. Quote: "State the password requirements, and make sure that the user can see them the entire time that the field is selected."
- Fix: render the rule text under the password input while it has focus. If DRP-008 is fixed there is one short rule to show.

### DRP-010  recommended  src/pages/Login.tsx:30
- Anchor: `type="password"`
- Source: sources.md#DRP-010
- Evidence: `src/pages/Login.tsx:30` (`type="password"`), `src/pages/SignUp.tsx:46` (`type="password"`), `src/pages/SignUp.tsx:48` (`type="password"`)
- Why: all three password inputs are always masked and no control reveals them. Quote: "Allow users to unmask the password"
- Fix: add a `type="button"` control beside each input that switches the input between `password` and `text`.

### DRP-011  recommended  src/pages/Login.tsx:25
- Anchor: `<GoogleLogin`
- Source: sources.md#DRP-011
- Evidence: `src/pages/Login.tsx:25` (`<GoogleLogin`), `src/pages/SignUp.tsx:38` (`<form onSubmit={submit}>`)
- Why: sign-in offers Google, sign-up offers only the long form. Quote: "However, you should also enable users to sign in using a third-party identity provider, also known as federated login."
- Fix: render `GoogleLogin` above the form on the sign-up page and send it to the same `finish` path.

### DRP-012  recommended  src/pages/Board.tsx:11
- Anchor: `Notification.requestPermission()`
- Source: sources.md#DRP-012
- Evidence: `src/pages/Board.tsx:11` (`Notification.requestPermission()`), `src/pages/Board.tsx:12` (`navigator.geolocation.getCurrentPosition`)
- Why: two permission requests run the moment the first screen mounts, before the user has done anything that uses notifications or location. Reach: web (web.dev), iOS (Apple), Android (Android and Nielsen Norman Group pages on mobile apps). Quote: "Never ask on page load or without user interaction"
- Fix: delete both calls from the mount effect and call each from the handler of the feature that needs it, with a short reason shown first.

### DRP-013  recommended  src/pages/Welcome.tsx:4
- Anchor: `const slides = [`
- Source: sources.md#DRP-013
- Evidence: `src/pages/Welcome.tsx:4` (`const slides = [`), `src/pages/Welcome.tsx:21` (`{last ? "Done" : "Next"}`), `src/pages/VerifyEmail.tsx:15` (`navigate("/welcome")`)
- Why: the tour has 6 slides on the path the app's own links lead a new user through (the confirmation page links to it and it leads on to setup), and its one button is Next or Done, with no way to skip. Reach: the Nielsen Norman Group tutorials page speaks of apps and products in general; its onboarding page and the Apple and Android pages speak of mobile apps. No fetched page speaks only of web sites. Quote: "Users want to start using the product right away."
- Fix: add a skip button that calls `navigate("/setup")` on every slide, or remove the route and show tips inside the board.

### DRP-014  recommended  src/Gate.tsx:8
- Anchor: `session.profileDone`
- Source: sources.md#DRP-014
- Evidence: `src/Gate.tsx:8` (`session.profileDone`), `src/pages/Setup.tsx:23` (`<select required value={role}`), `src/pages/Setup.tsx:30` (`<select required value={teamSize}`), `src/pages/Setup.tsx:43` (`disabled={[!role, !teamSize, !theme][step]}`)
- Why: the gate sends every new user to setup, and role and team size are each required before the board because the button stays disabled until each is chosen; the board reads neither. Reach: web.dev covers asking for user data at sign-up only when needed; the Apple and Nielsen Norman Group onboarding pages speak of mobile apps and cover customization and theme steps. Quote: "Collect additional user data (such as name and address) only when you need to, and when the user sees a clear benefit from providing that data."
- Fix: drop the `profileDone` redirect from the gate and move the two questions to settings.

### DRP-015  recommended  src/pages/Board.tsx:36
- Anchor: `No tasks yet.`
- Source: sources.md#DRP-015
- Evidence: `src/pages/Board.tsx:36` (`No tasks yet.`), `src/pages/Board.tsx:14` (`event.key === "n"`)
- Why: the first screen says there are no tasks and offers nothing to click; the only way to add one is the n key, which the screen never mentions. Quote: "Do not default to totally empty states."
- Fix: in the empty branch render a button that calls `setComposing(true)`, labelled "Add your first task".

### DRP-016  recommended  src/pages/Setup.tsx:7
- Anchor: `useState(0)`
- Source: sources.md#DRP-016
- Evidence: `src/pages/Setup.tsx:7` (`useState(0)`), `src/pages/Setup.tsx:8` (`useState("")`), `src/pages/Setup.tsx:9` (`useState("")`), `src/pages/Setup.tsx:10` (`useState("")`), `src/pages/SignUp.tsx:9` (`useState({`)
- Why: the setup step and its three answers, and the sign-up form's answers, live only in component state, so going back from either page and returning leaves empty fields. Reach: the GOV.UK back link page covers losing progress when a web user goes back; Android design guidance covers extensive forms and checkpoints on Android. No fetched page covers a refresh on the web. Quote: "Although browsers have a back button, some sites break when you use it - so many users avoid it, instead of losing their progress in a service."
- Fix: write the step and answers to `sessionStorage` on each change and read them back in the initial state.

### DRP-018  recommended  src/pages/Board.tsx:31
- Anchor: `Rate us five stars.`
- Source: sources.md#DRP-018
- Evidence: `src/pages/Board.tsx:31` (`Rate us five stars.`)
- Why: a rating request opens over the first screen before any task exists. Reach: the Nielsen Norman Group page speaks of popups on websites and applications; the Apple page speaks of ratings and purchases in apps and games. Quote: "never show a popup before users can glean value from your website or application"
- Fix: start `rate` as false and set it to true after the first task is added.

### DRP-019  recommended  src/pages/Login.tsx:30
- Anchor: `id="current-password"`
- Source: sources.md#DRP-019
- Evidence: `src/pages/Login.tsx:30` (`id="current-password"`)
- Why: the sign-in form has a password input and no link to a reset page, so a user who forgot it has no way on. Quote: "Make it easy for users to reset their password, and make the Forgot your password? link obvious."
- Fix: add `<Link to="/reset">Forgot your password?</Link>` under the input and a reset route.

## Ask the owner

- DRP-001: Does the first task need to know who the user is?
- DRP-002: Is any feature reachable only by email, so that an unconfirmed address would expose another person's information?
- DRP-003: Which of username, phone, company and date of birth does the product use before the first task?
- DRP-011: Is there a reason sign-up cannot offer the Google option that sign-in offers?
- DRP-012: Does creating the first task need notifications or location?
- DRP-013: Does creating the first task need anything the tour teaches?
- DRP-014: Which of role and team size does the board need before the first task?
- DRP-018: Must the user rate before the first task?

## Not reported

- DRP-005 on `src/pages/Login.tsx:28` (`autoComplete="username"`) and `src/pages/Login.tsx:30` (`autoComplete="current-password"`): the sign-in inputs name their purpose.
- DRP-006 on `src/pages/Login.tsx:28` (`type="email"`): the sign-in email input has the right type.
- DRP-007 on the sign-in form: no handler cancels paste there.
- DRP-004 on the sign-in form: it asks for each value once.
- DRP-014 theme step on `src/pages/Setup.tsx:37` (`<select required value={theme}`): not checked on web, because only mobile pages speak to theme and customization steps.
- DRP-013 tour re-shown on a later launch: not checked on web, because the web-reaching page speaks of tutorials shown at launch or at random points, not of one shown again after being skipped.
- DRP-016 refresh on web: not checked on web, because no fetched page covers it.

Dropoff: 4 required, 15 recommended, 8 to confirm. Path: 7 steps, 11 required fields, 7 gates before first value. Read-only; nothing was run or changed. A reading of the code, not a prediction of conversion.
