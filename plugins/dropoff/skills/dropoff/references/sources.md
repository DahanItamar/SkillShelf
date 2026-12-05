# Sources

Every rule in `rules.md` rests on the pages below. Each entry gives the page URL, a short quote copied from that page, and the date it was fetched. Typographic quotes and dashes were changed to plain ASCII and runs of whitespace to one space; the words are unchanged. A rule with no entry here does not exist in this skill. Pages change: when a quote no longer matches the live page, say so in the report and treat the rule as stale.

All fetched 2026-12-05. Apple's Human Interface Guidelines pages draw their text in the browser; the quotes were read from the page's own content feed, whose URL is given on each Apple line. Nothing in this skill comes from memory: a claim without a line here was left out.

Each line carries `reach`: the platforms its page speaks about. `web` is web sites and web apps, `ios` and `android` are those platforms, `mobile` is mobile apps in general, `any` is platform-neutral. A finding quotes only a line whose reach covers the project's platform; `mobile` covers `ios` and `android`.

Several pages are not about sign-up in general. Baymard's figures describe online shopping checkout, the GOV.UK page is written for government services, and the Apple and Android pages describe their own platforms. The Applies and Reach lines of each rule say where it reaches.

### DRP-001 Account required before any value
- https://www.nngroup.com/articles/login-walls/ | reach web, mobile | fetched 2026-12-05 | "Users are utterly vexed to have to enter information before they get a taste of what is in store for them."
- https://www.nngroup.com/articles/login-walls/ | reach web, mobile | fetched 2026-12-05 | "if there is the slimmest chance that those benefits are not evident, forego the login wall"
- https://developer.apple.com/design/human-interface-guidelines/managing-accounts | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/managing-accounts.json | reach ios | fetched 2026-12-05 | "Ask people to create an account only if your core functionality requires it; otherwise, let people enjoy your app or game without one."
- https://developer.apple.com/design/human-interface-guidelines/managing-accounts | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/managing-accounts.json | reach ios | fetched 2026-12-05 | "People often abandon apps when they're forced to sign in before they can do anything useful."
- https://developer.apple.com/design/human-interface-guidelines/managing-accounts | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/managing-accounts.json | reach ios | fetched 2026-12-05 | "For example, a shopping app might let people browse as much as they want, requiring sign-in only when they're ready to make a purchase."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Wherever possible you should avoid gating features behind login."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "If the main reason you ask users to create an account is to save information between navigations or browsing sessions, consider using client-side storage instead."
- https://baymard.com/lists/cart-abandonment-rate | reach web | fetched 2026-12-05 | "The site wanted me to create an account"

### DRP-002 Email confirmation blocks first use
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "This guidance is for government teams that build online services."
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "Only use email confirmation loops if: critical functionality in the service is only available via email"
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "for example, a password reset accidentally using the wrong email address would give someone else access to sensitive information about the user"
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "Email confirmation loops can be disruptive because they force users to switch from your service to their email account and back again."
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "In a blocking loop, the user cannot use the service until they've confirmed their email address."
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "Blocking loops have a simpler flow, but if a user cannot complete the loop then they're unable to use the service at all."
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "In the non-blocking version, they can continue to use the service, but will be reminded regularly that they need to confirm their email."
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "let them resend the activation email"
- https://design-system.service.gov.uk/patterns/confirm-an-email-address/ | reach web | fetched 2026-12-05 | "let them change their email address and confirm that instead"

### DRP-003 Sign-up asks for more than it needs
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "On sign-up, ask for as little as possible. Collect additional user data (such as name and address) only when you need to, and when the user sees a clear benefit from providing that data."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Don't insist on a username unless (or until) you need one."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "To optimize the registration flow, collect only the minimum information needed upfront, such as email and password, or combine steps to reduce friction."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "Before including any input field, critically assess if the information is truly necessary."

### DRP-004 Email or password typed twice
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "Some sites force users to enter emails or passwords twice. That might reduce errors for a few users, but causes extra work for all users, and increases abandonment rates"
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Don't double up your inputs just to make sure users get their contact details right."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Instead, send a confirmation code to the user once they've entered their contact details, then continue with account creation once they respond."
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "It's better to enable users to confirm their email address (you'll need to do that anyway) and make it easy for them to reset their password if necessary."

### DRP-005 Sign-up and sign-in fields do not name their purpose
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "For sign-up forms use autocomplete="new-password" for new passwords, and add autocomplete values to other form fields wherever possible, such as autocomplete="email" and autocomplete="tel""
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "Use autocomplete="current-password" and id="current-password" for a sign-in password input."
- https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html | reach web | fetched 2026-12-05 | "Understanding SC 1.3.5 Identify Input Purpose (Level AA)"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "The purpose of each input field collecting information about the user can be programmatically determined when:"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "new-password - A new password (e.g., when creating an account or changing a password)"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "name - Full name"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "given-name - Given name"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "family-name - Family name"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "username - A username"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "email - E-mail address"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "organization - Company name corresponding to the person, address, or contact information in the other fields associated with this field"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "bday - Birthday"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "tel - Full telephone number, including country code"
- https://react.dev/reference/react-dom/components/input | reach web | fetched 2026-12-05 | "autoComplete: A string. Specifies one of the possible autocomplete behaviors."
- https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete | reach web | fetched 2026-12-05 | "A new password. When creating a new account or changing passwords, this should be used for an "Enter your new password" or "Confirm new password" field"
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "current-password - The current password for the account identified by the username field (e.g., when logging in)"

### DRP-006 Email and phone fields use the wrong input type
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "Use <input type="email"> to give mobile users an appropriate keyboard and enable basic built-in email address validation by the browser"
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "If you need to use a telephone number instead of an email address, <input type="tel"> enables a telephone keypad on mobile."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "You should also use the appropriate type attribute to provide the right keyboard on mobile and enable basic built-in validation by the browser."

### DRP-007 Pasting into the password field is blocked
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Disallowing password pasting annoys users, encourages passwords that are memorable (and therefore may be easier to compromise) and, according to organizations such as the UK National Cyber Security Centre, may actually reduce security"
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | reach any | fetched 2026-12-05 | "Allow users to paste into the username, password, and MFA fields."
- https://pages.nist.gov/800-63-4/sp800-63b.html | reach any | fetched 2026-12-05 | "Verifiers SHALL allow the use of password managers and autofill functionality."
- https://pages.nist.gov/800-63-4/sp800-63b.html | reach any | fetched 2026-12-05 | "Verifiers SHOULD permit claimants to use the "paste" function when entering a password to facilitate password manager use when password autofill APIs are unavailable."
- https://www.w3.org/TR/WCAG22/ | reach web | fetched 2026-12-05 | "Examples of mechanisms that satisfy this criterion include: support for password entry by password managers to reduce memory need, and copy and paste to reduce the cognitive burden of re-typing."
- https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html | reach web | fetched 2026-12-05 | "Understanding SC 3.3.8 Accessible Authentication (Minimum) (Level AA)"
- https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html | reach web | fetched 2026-12-05 | "or users are prevented from copy and paste operations (as they may rely on standalone/external third party password managers), then the page would fail this criterion unless an alternative is provided."

### DRP-008 Password composition rules or a short maximum
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | reach any | fetched 2026-12-05 | "Allow usage of all characters including unicode and whitespace. There should be no password composition rules limiting the type of characters permitted. There should be no requirement for upper or lower case or numbers or special characters."
- https://pages.nist.gov/800-63-4/sp800-63b.html | reach any | fetched 2026-12-05 | "Verifiers and CSPs SHALL NOT impose other composition rules (e.g., requiring mixtures of different character types) for passwords."
- https://pages.nist.gov/800-63-4/sp800-63b.html | reach any | fetched 2026-12-05 | "Verifiers and CSPs SHOULD permit a maximum password length of at least 64 characters."
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | reach any | fetched 2026-12-05 | "Implement a reasonable maximum password length, at least 64 characters"
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Sign-up forms on some sites have password validation rules that don't allow the strong passwords generated by browser and third-party password managers."
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | reach any | fetched 2026-12-05 | "Minimum length for passwords should be enforced by the application."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Whatever rules you choose for passwords, you should never allow passwords that have been exposed in security breaches"

### DRP-009 Password rules shown only after a failed submit
- https://www.nngroup.com/articles/password-creation/ | reach web, mobile | fetched 2026-12-05 | "State the password requirements, and make sure that the user can see them the entire time that the field is selected."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "Ensure password requirements are clear and logical."
- https://baymard.com/blog/accounts-and-self-service-ux-research-2026 | reach web | fetched 2026-12-05 | "It is only after a password that doesn't meet the requirements is submitted that the site discloses the requirements"
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "as soon as the user has entered a value, not after they've submitted the sign-up form and had to wait for a response from your server."

### DRP-010 No way to show the password
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "You should add a Show password toggle to enable users to check the text they've entered"
- https://www.nngroup.com/articles/password-creation/ | reach web, mobile | fetched 2026-12-05 | "Allow users to unmask the password"
- https://www.nngroup.com/articles/stop-password-masking/ | reach web, mobile | fetched 2026-12-05 | "Users make more errors when they can't see what they're typing while filling in a form."

### DRP-011 Sign-up offers fewer ways in than sign-in
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "However, you should also enable users to sign in using a third-party identity provider, also known as federated login."
- https://developer.apple.com/design/human-interface-guidelines/managing-accounts | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/managing-accounts.json | reach ios | fetched 2026-12-05 | "If you don't use Sign in with Apple in your iOS, iPadOS, macOS, or visionOS app, prefer using a passkey."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "Integrating with established libraries like Passkeys and Single Sign-On (SSO) providers enhances trust and provides a seamless, familiar experience."
- https://developers.google.com/identity/passkeys | reach web, mobile | fetched 2026-12-05 | "Developers and users both hate passwords: they give a poor user experience, they add conversion friction, and they create security liability for both users and developers."

### DRP-012 Permission asked before the feature that needs it
- https://web.dev/articles/permissions-best-practices | reach web | fetched 2026-12-05 | "Never ask on page load or without user interaction"
- https://web.dev/articles/permissions-best-practices | reach web | fetched 2026-12-05 | "Asking for permission on page load is equivalent to asking a customer for sensitive information as they walk into a physical store."
- https://developer.apple.com/design/human-interface-guidelines/privacy | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/privacy.json | reach ios | fetched 2026-12-05 | "Request permission only when your app clearly needs access to the data or resource."
- https://developer.apple.com/design/human-interface-guidelines/privacy | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/privacy.json | reach ios | fetched 2026-12-05 | "Avoid requesting permission at launch unless the data or resource is required for your app to function."
- https://www.nngroup.com/articles/permission-requests/ | reach mobile | fetched 2026-12-05 | "Avoid asking for all permissions upfront, when the app is first installed."
- https://www.nngroup.com/articles/permission-requests/ | reach mobile | fetched 2026-12-05 | "Whenever possible, initiate a permission request when the user selects a feature that requires that permission."
- https://developer.android.com/training/permissions/requesting | reach android | fetched 2026-12-05 | "Ask for a permission in context, when the user starts to interact with the feature that requires it."
- https://developer.android.com/training/permissions/requesting | reach android | fetched 2026-12-05 | "It is a good idea to explain to the user why your app wants the permissions before you call requestPermissions()"

### DRP-013 Mandatory tour without a skip
- https://www.nngroup.com/articles/mobile-app-onboarding/ | reach mobile | fetched 2026-12-05 | "instructional onboarding should be brief, optional, and should only highlight the minimum that users need to know to use the app."
- https://www.nngroup.com/articles/mobile-app-onboarding/ | reach mobile | fetched 2026-12-05 | "ensure there's a highly visible Skip option, minimize the number of cards to only focus on need-to-know information, and focus on one concept per card."
- https://www.nngroup.com/articles/onboarding-tutorials/ | reach web, mobile | fetched 2026-12-05 | "Intrusive tutorials and lists of changes that are shown when an app is launched or at random points during the user's session are a type of push revelation."
- https://www.nngroup.com/articles/onboarding-tutorials/ | reach web, mobile | fetched 2026-12-05 | "Users want to start using the product right away."
- https://developer.apple.com/design/human-interface-guidelines/onboarding | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/onboarding.json | reach ios | fetched 2026-12-05 | "design a flow that's fast, fun, and optional."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "If you do use a walkthrough, always ensure there is a clear and persistent option to skip or login immediately."
- https://developer.apple.com/design/human-interface-guidelines/onboarding | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/onboarding.json | reach ios | fetched 2026-12-05 | "If you let people skip the tutorial when they first launch your app or game, don't present it again on subsequent launches, but make sure it's easy for people to find if they want to view it later."

### DRP-014 Nonessential setup required before first value
- https://developer.apple.com/design/human-interface-guidelines/onboarding | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/onboarding.json | reach ios | fetched 2026-12-05 | "Postpone nonessential setup flows or customization steps."
- https://developer.apple.com/design/human-interface-guidelines/onboarding | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/onboarding.json | reach ios | fetched 2026-12-05 | "Provide reasonable default settings so most people can immediately start interacting with your app or game without performing additional configuration."
- https://web.dev/articles/sign-up-form-best-practices | reach web | fetched 2026-12-05 | "Collect additional user data (such as name and address) only when you need to, and when the user sees a clear benefit from providing that data."
- https://www.nngroup.com/articles/onboarding-tutorials/ | reach web, mobile | fetched 2026-12-05 | "Users want to start using the product right away."
- https://www.nngroup.com/articles/mobile-app-onboarding/ | reach mobile | fetched 2026-12-05 | "visual-design customization, such as selecting a color scheme, doesn't belong in onboarding."
- https://www.nngroup.com/articles/mobile-app-onboarding/ | reach mobile | fetched 2026-12-05 | "If you can't explain why gathering that data is beneficial at launch, this information should be gathered later, once the user can better understand why it's necessary."

### DRP-015 First screen is empty with no next action
- https://www.nngroup.com/articles/empty-state-interface-design/ | reach web | fetched 2026-12-05 | "Do not default to totally empty states."
- https://www.nngroup.com/articles/empty-state-interface-design/ | reach web | fetched 2026-12-05 | "Provide direct pathways (i.e., links) to getting started with key tasks related to populating the empty state."
- https://www.nngroup.com/articles/empty-state-interface-design/ | reach web | fetched 2026-12-05 | "Loggly: An empty-state screen provides 2 direct pathways for getting started: adding log sources or exploring with demo data."

### DRP-016 Progress lost when the user goes back or exits
- https://design-system.service.gov.uk/components/back-link/ | reach web | fetched 2026-12-05 | "Although browsers have a back button, some sites break when you use it - so many users avoid it, instead of losing their progress in a service."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "If a user accidentally backs out of an extensive form, requiring them to re-enter exhaustive information can lead to high abandonment rates."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "Provide a way to skip and resume later, like caching progress."

### DRP-017 Redirect loop between sign-in and the app
- https://www.rfc-editor.org/rfc/rfc9110.html | reach web | fetched 2026-12-05 | "The 3xx (Redirection) class of status code indicates that further action needs to be taken by the user agent in order to fulfill the request."
- https://www.rfc-editor.org/rfc/rfc9110.html | reach web | fetched 2026-12-05 | "A client SHOULD detect and intervene in cyclical redirections (i.e., "infinite" redirection loops)."

### DRP-018 Rating or purchase prompt before first value
- https://www.nngroup.com/articles/popups/ | reach web, mobile | fetched 2026-12-05 | "Regardless of the variation used, never show a popup before users can glean value from your website or application."
- https://developer.apple.com/design/human-interface-guidelines/onboarding | feed https://developer.apple.com/tutorials/data/design/human-interface-guidelines/onboarding.json | reach ios | fetched 2026-12-05 | "Prefer letting people experience your app or game before prompting them for ratings or purchases."

### DRP-019 No password recovery path from sign-in
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "and don't forget to add a Forgot password link."
- https://web.dev/articles/sign-in-form-best-practices | reach web | fetched 2026-12-05 | "Make it easy for users to reset their password, and make the Forgot your password? link obvious."
- https://developer.android.com/design/ui/mobile/guides/patterns/onboarding | reach android | fetched 2026-12-05 | "Never only assume a happy path through any account flows."

## Looked for and dropped

No rule was written where no fetchable page supported it.
- A number of slides, steps or fields at which a tour or form becomes too long: no page gave a threshold for onboarding or sign-up. The Nielsen Norman Group page says to minimize the cards; Baymard's field counts describe checkout only. Reports state the counts and make no threshold claim.
- Email verification: the only page found that treats it as a design pattern is the GOV.UK one. No page with research figures on blocking against non-blocking verification was found, so DRP-002 quotes no statistic.
- Returning a user to the page they asked for after sign-in: no page found.
- Web guidance on keeping answers when the user refreshes: none found from a standards, research or platform publisher. DRP-016 on the web rests on the GOV.UK back link page and covers going back only; refresh on the web is not checked.
- A pixiv passkey case-study figure was read and not used: no rule relies on it.
- Native autofill and keyboard-type attributes for iOS, Android, React Native and Flutter forms: no page fetched. DRP-005 and DRP-006 cover HTML forms only.
- Material Design onboarding and sign-in pages: the pages are drawn in the browser and no text could be fetched. The Android design page on authentication and onboarding was used instead.
- A Nielsen Norman Group article on social sign-in: none found. DRP-011 rests on web.dev, Apple, Android and Google pages.
