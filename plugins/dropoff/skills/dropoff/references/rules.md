# Rules

Each rule has an id, where it applies, what to read, the failing shape, the severity, the fix, and sometimes a question for the owner. The quotes and URLs are in `sources.md` under the same id.

Severity, exactly two words:

- **required**: the path cannot be completed as written, or a cited standard or security requirement is not met.
- **recommended**: the path can be completed, and the cited page says the shape costs users or advises against it.

A rule's Severity line names the one word that applies, except DRP-008, whose Severity line names both words with the condition for each; the finding carries the one whose condition holds.

A finding needs file:line evidence from this project. A search hit is a candidate, never a finding: read the hit and its caller in full.

Ask lines. Eight rules have an `Ask:` line: DRP-001, DRP-002, DRP-003, DRP-011, DRP-012, DRP-013, DRP-014, DRP-018. When the code shows the failing condition, raise the finding and also print the rule's Ask line under "Ask the owner"; an owner answer that shows the condition does not hold removes the finding. When the code cannot show the condition (for example, the data behind the first value lives on a server you cannot read), print the Ask line only and raise no finding. A rule without an `Ask:` line never produces an Ask line.

Evidence lines. Each rule's `Evidence lines:` entry names the lines to cite, in the order to list them. The first one present is the finding's heading line. A name ending in `+` means one or more lines, listed by file path in plain text order (`src/Gate.tsx` before `src/pages/Login.tsx`) and then by line number; `?` means optional. This is the one ordering rule: names in the order given, and inside a `+` name by path, then line.

The first value is the moment the owner names. Every rule that mentions "before first value" counts only what the user must pass before that moment.

Rules that depend on the first value: DRP-001, DRP-002, DRP-003, DRP-012, DRP-013, DRP-014, DRP-018. Until the first value is given and confirmed, the code cannot show their condition, so print their Ask line only. All other rules read the code alone.

A `Reach:` line says where the cited pages speak. When a rule has one, copy it into the finding's Why as `Reach: <that sentence>`, whether or not the project is inside it, so the reader can weigh the finding.

Platform. Every source line in `sources.md` carries a `reach` tag. A finding quotes only a source line whose reach covers the project's platform. If no line for the rule covers it, or covers only part of the rule, list that rule or part under "Not reported" as `not checked on <platform>`.

## Account and sign-up form

### DRP-001 Account required before any value
- Applies: web and mobile. The condition is that the first value does not need to know who the user is. The code shows it when nothing in the first-value path needs an identity (for example, data kept in client storage); if the data lives on a server you cannot read, print the Ask line only.
- Reach: web.dev and the Nielsen Norman Group pages speak of sites and apps in general, Apple's page of apps and games, and Baymard's figure of online checkout.
- Read: the router and every guard, middleware or redirect that sends a signed-out visitor to sign-in or sign-up; the landing screen; how the data behind the first value is stored.
- Fails when: every route that holds the first value is behind a sign-in or sign-up guard, the landing screen offers no way to try the product first, and nothing in the first-value code needs an identity or server account (for example, data kept in client storage).
- Evidence lines: guard line; entry line?; data line?
- Severity: recommended. Baymard measured the account request for online checkout; the other pages are about sites and apps in general.
- Fix: let the first-value route render for a signed-out visitor and move the account request to the first action that needs an identity, such as saving to the server or sharing.
- Ask: "Does the first value need to know who the user is?"

### DRP-002 Email confirmation blocks first use
- Applies: web and mobile. Only when the guard enforces confirmation in client code you can read; a block enforced only by the server is "not checked".
- Reach: the one page is the GOV.UK Design System pattern, which says it is guidance for government teams that build online services; it is a design pattern, not a measured result for other apps.
- Read: guards and redirects that test a verified or confirmed flag; the screen that tells the user to check their email.
- Fails when: a guard sends a signed-in, unconfirmed user to a screen from which the first value cannot be reached, and nothing in the first-value code needs a confirmed address.
- Evidence lines: guard line; screen line?
- Severity: recommended.
- Fix: let the user continue, show a reminder with a resend action and a way to change the address, and block only the actions that need a confirmed address.
- Ask: "Is there functionality that is only reachable by email, so that an unconfirmed address would give someone else access to a user's information?" An answer of yes is the pattern's own exception and removes the finding.

### DRP-003 Sign-up asks for more than it needs
- Applies: web and mobile.
- Read: the sign-up form, its validation and any schema that marks fields required; what the first-value code does with each field.
- Fails when: a field is required at sign-up (a `required` attribute, a validation that rejects an empty value, a schema without optional) and no code before the first value reads it, or the form requires a username in addition to an email address.
- Evidence lines: field line+
- Severity: recommended.
- Fix: remove the field, make it optional, or ask for it at the first moment the product uses it.
- Ask: "Which of these fields does the product use before the first value?" List each candidate field by name.

### DRP-004 Email or password typed twice
- Applies: web and mobile.
- Read: the sign-up form and its submit handler.
- Fails when: the form has a second input for the email address or the password and the submit handler rejects when the two differ.
- Evidence lines: repeat-check line+
- Severity: recommended.
- Fix: remove the repeat input. Confirm the email address by sending a code or link, and let a failed sign-in lead to password reset.

### DRP-005 Sign-up and sign-in fields do not name their purpose
- Applies: HTML forms (web, and web views). Native form attributes are not covered: report them as not checked.
- Read: every input on the sign-up and sign-in screens that collects information about the user: name, email, telephone number, username, company, date of birth or password. In JSX the attribute is written `autoComplete`.
- Fails when: such an input has no autocomplete token that names its purpose, or has `off`. Tokens from the WCAG list: `name`, `given-name`, `family-name`, `email`, `tel`, `organization`, `bday`, `username` (for a username input, and for the email or username input of a sign-in form), `new-password` on every password input of a sign-up form, `current-password` on the sign-in password input.
- Evidence lines: input line+
- Severity: required. WCAG 1.3.5 Identify Input Purpose is a Level AA conformance criterion for these fields.
- Fix: add the token to each input. Use `new-password` for a sign-up password and for the repeat password input if one remains.

### DRP-006 Email and phone fields use the wrong input type
- Applies: HTML forms.
- Read: the `type` of the email and telephone inputs.
- Fails when: an email address is collected with `type="text"` or a telephone number with `type="text"`.
- Evidence lines: input line+
- Severity: recommended.
- Fix: `type="email"` for an email address and `type="tel"` for a telephone number.

## Passwords

### DRP-007 Pasting into the password field is blocked
- Applies: web; also any native code that plainly blocks paste.
- Read: handlers on password, username and one-time-code inputs.
- Fails when: a handler cancels the paste event on one of those inputs, or a script stops password managers from filling it.
- Evidence lines: handler line+
- Severity: required. WCAG 3.3.8 (Level AA) names password managers and copy and paste as mechanisms that satisfy it; the sentence that says a page which stops them fails comes from WCAG's Understanding document for 3.3.8, which explains the criterion rather than being the criterion. The Level AA label for 3.3.8 is the title of that Understanding page. OWASP says to allow paste, and NIST's wording is that verifiers SHOULD permit it.
- Fix: delete the handler.

### DRP-008 Password composition rules or a short maximum
- Applies: web and mobile, on the sign-up password.
- Read: the sign-up validation, on the client and in any shared schema.
- Fails when: validation requires upper case, digits or symbols, limits which characters are allowed, or sets a maximum length below 64 characters.
- Evidence lines: composition line?; limit line?
- Severity: required when the code has a composition rule or a character restriction, because NIST SP 800-63B says verifiers SHALL NOT impose other composition rules and OWASP says there should be none; recommended when the only failure is a maximum length below 64 characters (for example `maxLength={20}` with no composition rule), because that is a SHOULD in NIST and a recommendation in OWASP. One finding for the rule: when both are present, report it as required and cite both lines; when only the maximum is present, report it as recommended and the limit line is the heading.
- Fix: enforce a minimum length only and raise the maximum to at least 64. Check candidates against a list of known-compromised passwords on the server.

### DRP-009 Password rules shown only after a failed submit
- Applies: web and mobile, when the sign-up has any password rule.
- Read: where the rule text appears: in the form markup, or only in an error message set after submit.
- Fails when: a password rule is named only in a message produced after the user submits or after the field loses focus with a bad value.
- Evidence lines: message line
- Severity: recommended.
- Fix: show the rules next to the password field while it is focused, and check as the user types.

### DRP-010 No way to show the password
- Applies: web and mobile, on sign-up and sign-in password inputs.
- Read: the password inputs and the controls beside them.
- Fails when: a password input is always masked and no control reveals it.
- Evidence lines: input line+
- Severity: recommended.
- Fix: add a button of `type="button"` that toggles the input between password and text, labelled "Show password".

## Ways in

### DRP-011 Sign-up offers fewer ways in than sign-in
- Applies: web and mobile. Only when the project already has a social, federated or passkey sign-in somewhere (a sign-in screen, a provider package, a platform credential call) and the sign-up screen does not offer it. A project with no such option anywhere gets an "Ask the owner" line, not a finding.
- Read: the sign-in and sign-up screens; the dependency list for identity providers; native code for passkey or Sign in with Apple calls.
- Fails when: sign-in renders a social, federated or passkey option and sign-up renders only an email and password form.
- Evidence lines: offered line; sign-up form line
- Severity: recommended.
- Fix: render the same options on the sign-up screen.
- Ask: "Is there a reason sign-up cannot offer the options sign-in offers?"

## Before value

### DRP-012 Permission asked before the feature that needs it
- Applies: web and mobile.
- Reach: web (web.dev), iOS (Apple), Android (Android and Nielsen Norman Group pages on mobile apps).
- Read: effects that run on mount, start-up or the first screen; calls that request notifications, location, camera, microphone, contacts or tracking; which feature uses each.
- Fails when: a permission request runs on app start or when the first screen mounts, rather than when the user starts the feature that uses it, or several requests run in a row.
- Evidence lines: request line+
- Severity: recommended. A request at launch is not a finding when the product cannot function without it: ask.
- Fix: move each request into the handler of the action that needs it, and put a short reason before it.
- Ask: "Does the first value need this permission?"

### DRP-013 Mandatory tour without a skip
- Applies: web and mobile.
- Reach: the Nielsen Norman Group tutorials page speaks of apps and products in general; its onboarding page and the Apple and Android pages speak of mobile apps. No fetched page speaks only of web sites.
- Read: screens shown between sign-up and the first screen; the component that pages through them; whether they are remembered once seen.
- Fails when: the tour is on the path the app's own links and redirects lead a new user through, and has no skip or close control on every screen, or, on iOS, a tour the user skipped is shown again on a later launch. Report the number of screens; no page gives a limit. A tour shown again on a later launch is checked on iOS only: the iOS page speaks of a tour the user skipped, and the web-reaching Nielsen Norman Group tutorials page speaks of tutorials shown at launch or at random points, not of one shown again after being skipped, so on the web list it under "Not reported" as `not checked on web`.
- Evidence lines: slide list line; control line; entry link line?
- Severity: recommended.
- Fix: add a visible skip on every screen; on iOS also store that the tour was seen, and move the tour to a place the user can open later.
- Ask: "Does the first value need anything the tour teaches?"

### DRP-014 Nonessential setup required before first value
- Applies: web and mobile. On the web only profile-style questions are checked (role, team size, company and the like); a theme, appearance or other customization step is checked on mobile only, and on the web it is listed under "Not reported" as not checked.
- Reach: web.dev covers asking for user data at sign-up only when needed; the Apple and Nielsen Norman Group onboarding pages speak of mobile apps and cover customization and theme steps.
- Read: the screens and forms between sign-up and the first screen; which of them every user must complete.
- Fails when: a profile, preference or theme step is mandatory (a guard sends the user to it, or its button stays disabled until it is answered) and nothing before the first value reads its result.
- Evidence lines: guard line; step line+; enforcement line?
- Severity: recommended.
- Fix: apply a default, skip the step, and offer the choice in settings or at the first moment it matters.
- Ask: "Which of these answers does the product need before the first value?"

### DRP-015 First screen is empty with no next action
- Applies: the first screen the user lands on after sign-up, only. Empty, loading and error states elsewhere are out of scope.
- Read: the component of that screen and the branch it renders when the user has no data yet.
- Fails when: the no-data branch renders only a message, or nothing, and offers no button or link that starts the first task and no sample content.
- Evidence lines: empty-branch line; hidden-action line?
- Severity: recommended.
- Fix: in that branch, render a button that starts the first task, and if useful a sample item or a link to import.

### DRP-016 Progress lost when the user goes back or exits
- Applies: web and mobile, for sign-up, setup or onboarding that takes more than one screen or asks several inputs. A form on one screen with several inputs counts. On the web only going back is checked; a refresh on the web is listed under "Not reported" as not checked.
- Reach: the GOV.UK back link page covers losing progress when a web user goes back; Android design guidance covers extensive forms and checkpoints on Android. No fetched page covers a refresh on the web.
- Read: where each step's answers live: component state only, or storage, the URL or the server.
- Fails when: answers and the current step live only in component state and nothing saves them, so going back, or an accidental exit on mobile, loses all of them.
- Evidence lines: state line+
- Severity: recommended.
- State lines to cite: the line that declares the step index, if there is one, and the line that declares each answer's state (one line per state variable, or the declaration line of the object that holds them). Every form or step whose state is kept only in component state gets its lines.
- Fix: save answers as the user moves between steps, in storage or on the server, and restore them on return.

### DRP-017 Redirect loop between sign-in and the app
- Applies: web and mobile router code.
- Reach: RFC 9110 covers HTTP 3xx redirects and says a client should detect redirect loops; it does not cover redirects made by client-side router code. The severity rests on the path not being completable, not on the RFC.
- Read: every guard and redirect on the path from sign-in to the first screen, with the condition each one tests.
- Fails when: two redirects send a user to each other under one condition, for example a guard sends a user to sign-in when a session is expired and sign-in sends any user with a stored session back to the app. Cite both lines.
- Evidence lines: guard line; redirect-back line
- Severity: required, because the path cannot be completed. The quote is context about HTTP redirects, not a requirement on router code.
- Fix: make both sides test the same condition, or clear the stale session on the way to sign-in.

### DRP-018 Rating or purchase prompt before first value
- Applies: web and mobile.
- Reach: the Nielsen Norman Group page speaks of popups on websites and applications; the Apple page speaks of ratings and purchases in apps and games.
- Read: the first screen and the effects it runs; modals and paywalls shown before the first value.
- Fails when: a rating request or a purchase prompt is shown on or before the first screen, before the user has done the first-value action.
- Evidence lines: prompt line
- Severity: recommended. A purchase that the product cannot work without is the owner's call: ask.
- Fix: show the prompt after the first-value action.
- Ask: "Must the user rate or buy before the first value?"

## Sign-in

### DRP-019 No password recovery path from sign-in
- Applies: web and mobile, when sign-in uses a password.
- Read: the sign-in screen and the routes it links to.
- Fails when: the sign-in screen has a password input and no link or control to a reset flow.
- Evidence lines: password input line
- Severity: recommended.
- Fix: add a "Forgot password" link next to the password input.
