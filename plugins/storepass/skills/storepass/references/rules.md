# Rules

Each rule: id, what to read, the failing shape, severity, the official reference, the fix. Quotes and URLs are in `sources.md` under the same id. Severity meaning:

- **blocker**: the cited page says the store will not accept or will reject this.
- **likely**: reviewers cite it, but the page leaves room for judgement, or the project alone cannot prove the failure.
- **advice**: good practice; the source is thin or the call is a reading, not a policy statement.

A finding with no file:line evidence is not a finding. If the answer lives in a store console (privacy answers, demo account, last uploaded build number), list it under "Ask the owner" instead.

## iOS

### STP-001 Protected resource used, purpose string missing
- Read: `Info.plist` (or `app.json` `expo.ios.infoPlist`, config plugin options), the Swift/Objective-C/JS/Dart source and the dependency list.
- "Used" means a source file calls or imports the API, or a dependency that some source file imports does. A dependency listed in a manifest that no source file imports is not use.
- Fails when: the project uses an API that reaches camera, microphone, photo library, contacts, location, Face ID, Bluetooth, motion or health data, and the matching key is absent or empty. Keys: `NSCameraUsageDescription`, `NSMicrophoneUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSContactsUsageDescription`, `NSLocationWhenInUseUsageDescription`, `NSLocationAlwaysAndWhenInUseUsageDescription`, `NSFaceIDUsageDescription`, `NSBluetoothAlwaysUsageDescription`, `NSMotionUsageDescription`, `NSHealthShareUsageDescription`.
- Severity: blocker. Guideline 5.1.1(ii).
- Fix: add one purpose string per resource, written as in STP-002; or remove the API reference.

### STP-002 Purpose string vague
- Read: every `*UsageDescription` value, in every localization the project ships.
- Fails when: the string only restates the resource ("To use location."), promises a general benefit with no feature, is a placeholder, is identical across resources, or exists in one language while the app ships several.
- Severity: likely. Guideline 5.1.1(ii).
- Fix: one sentence, active voice, naming the feature and what the app does with the data. Offer a rewrite built from the feature the code shows. Never invent a feature the code does not have.

### STP-003 Required reason API used, not declared
- Read: `PrivacyInfo.xcprivacy` in every bundle that holds an executable or dynamic library (app, extensions, frameworks); source for the APIs in the five categories (user defaults, file timestamps, system boot time, disk space, active keyboards); `Podfile.lock`, Swift package lock, and `ios/` folders of dependencies.
- Fails when: an API from a category is called in the project's own code and `NSPrivacyAccessedAPITypes` has no entry for that category, or no `PrivacyInfo.xcprivacy` exists at all. Separately, it also fires when any declared category has an empty `NSPrivacyAccessedAPITypeReasons` array, even if no call to that category's API is seen: cite that line too (Apple: "must declare one or more approved reasons").
- Severity: blocker. Apple privacy manifest and required reason API pages (no App Review guideline number).
- Fix: add a dictionary with `NSPrivacyAccessedAPIType` and `NSPrivacyAccessedAPITypeReasons`. Name the candidate reason codes for the category from `sources.md` and let the owner choose; do not choose for them. Dependencies must carry their own manifest; report one that does not under STP-005.

### STP-004 Tracking and the App Tracking Transparency prompt
- Read: `Info.plist` for `NSUserTrackingUsageDescription`, source for `requestTrackingAuthorization`, `PrivacyInfo.xcprivacy` for `NSPrivacyTracking` and `NSPrivacyTrackingDomains`, `app.json` plugins (for example `expo-tracking-transparency`).
- Fails when: the ATT framework is called and the usage key is absent (the app crashes); or `NSPrivacyTracking` is true with no domains; or advertising or cross-company data sharing is present and no prompt exists; or any feature is blocked until tracking is allowed.
- Severity: blocker. Guideline 5.1.2(i).
- Fix: add the key with a specific string, call the prompt before any tracking, list the tracking domains, and keep every feature usable when the user declines tracking.
- Deciding whether an SDK "tracks" is the owner's call. When SDKs that may share data with other companies are present and `NSPrivacyTracking` is false, do not make a finding; add one line to "Ask the owner" that names every such SDK: "Do <SDK names> use data for tracking as Apple defines it? `NSPrivacyTracking` is false at <file:line>."

### STP-005 SDKs Apple lists as needing a privacy manifest
- Read: `Podfile.lock`, `Package.resolved`, `pubspec.lock`, `package.json`, `Cartfile`. Read the live Apple SDK list.
- Fails when: a listed SDK (or a wrapper that repackages one) is present and the build folder or the SDK's source folder has no `PrivacyInfo.xcprivacy`, or the version predates its manifest.
- Severity: likely when a missing manifest is seen; advice when the project folder cannot show it (dependencies not installed).
- Fix: update the SDK to a version that ships a manifest; confirm after a build by checking the bundle.

### STP-006 Privacy label and Data safety answers against the project
- Read: permissions (manifest and plist), SDK list, network code, login code, `PrivacyInfo.xcprivacy` `NSPrivacyCollectedDataTypes`.
- Fails when: the project shows a data type collected (code that reads location and sends it, an account with email sent to a server, contacts read and sent, an advertising or analytics SDK) and the draft answers, an existing `PrivacyInfo.xcprivacy`, or a pasted form screenshot omit it. A permission with no code that reads or sends the data is not a row.
- Severity: likely.
- Output: the draft table in `templates.md`. Every row cites the project evidence. For an SDK, the row says "SDK present: copy its published data disclosure" and never states what the SDK collects.
- Fix: complete the App Store Connect App Privacy answers and the Play Data safety form to match; record the pairing so the next update starts from it.

### STP-009 Third-party login without an equivalent option
- Read: login screens, auth dependencies (Google, Facebook, other social login), `ios.usesAppleSignIn`, `com.apple.developer.applesignin` in the entitlements file.
- Fails when: a third-party or social login sets up or authenticates the primary account and no other login service meeting the guideline's three conditions (limits data collection to name and email; lets the user keep the email private; does not collect interactions for advertising without consent) is offered, and none of the guideline's listed exceptions applies.
- Severity: blocker. Guideline 4.8.
- Fix: offer Sign in with Apple or another service that limits data to name and email, lets the user hide the email, and does not track for advertising without consent. State which exception applies if one does.

## Both stores

### STP-007 Digital goods paid outside the store billing
- Read: paywall and checkout code, links opened from purchase screens, payment SDKs, the purchase/billing dependency.
- Fails when: features, content, credits or subscriptions are unlocked by a mechanism of the app's own (Apple 3.1.1 names "license keys, augmented reality markers, QR codes, cryptocurrencies and cryptocurrency wallets"), or a button, link or in-app webview sends the user to a payment method other than the store billing (Google Payments names "In-app webviews, buttons, links, messaging, advertisements, or other calls to action"), and no store billing path exists. Physical goods and services consumed outside the app are not this finding.
- Severity: blocker for Google Play, and for Apple outside the United States storefront. Guideline 3.1.1 (3.1.3 exceptions, 3.1.1(a) for entitled links); Google Payments policy. On the United States storefront Apple's text does not require the entitlement for buttons, external links or calls to action (quoted in `sources.md`), so do not call a link-only case a blocker there.
- Always add to "Ask the owner": "Which storefronts is this app released in?"
- Fix: route the unlock through the store billing; remove the link; or name the exception that applies and where the project proves it.

### STP-008 Subscription disclosure and restore
- Read: paywall screen, purchase code, restore code.
- Fails when: a subscribe button is shown with no price, period or what the user gets; or purchasable items exist and no restore action is reachable; or the subscription only works on one device.
- Severity: likely. Guideline 3.1.2(a), 3.1.2(c), 3.1.1; Google Payments policy on terms and pricing.
- Fix: show price, period and benefit next to the button, add a visible restore action, and prepare an expired-subscription demo account (STP-012).

### STP-010 Account deletion
- Read: sign-up code, settings and profile screens, the account API client.
- Fails when: accounts can be created in the app and no in-app route starts deletion; or the only option is deactivate, a support email, a phone call or a chat; or there is no web link for Google's form.
- Severity: blocker. Guideline 5.1.1(v); Google Play account deletion requirement.
- Fix: add a clearly labelled delete action in account settings; delete the account record and associated personal data; warn about active subscriptions; provide the web link and fill the Play "Data deletion" questions.
- Separate advice line, only when Sign in with Apple is used: Apple's page says apps "should use the Sign in with Apple REST API to revoke user tokens". Report it as one advice-level line in the same block, never as a reason to call the finding a blocker.

### STP-011 Placeholder and temporary content
- Read: UI strings, assets, config, store listing text if present, URLs.
- Fails when: lorem ipsum, "TODO", "coming soon" on a reachable screen, sample data shown as real, a placeholder host (`example.com`), localhost or a staging URL in a link or endpoint the release build uses, empty web pages, links that cannot work. A placeholder URL that is the privacy policy link is reported here, not under STP-019.
- Severity: likely. Guideline 2.1(a) ("fully functional URLs").
- Fix: replace or remove; hide unfinished screens behind code that does not ship.

### STP-012 Reviewer access
- Read: auth code, route guards, onboarding, the review notes if given.
- Raise the question when: parts of the app need sign-in, membership, a code, a location, hardware or a live back end.
- Severity: none. Never a finding block, because credentials and notes live in the consoles. Always an "Ask the owner" line that cites the file:line of the sign-in gate and asks whether the review notes carry: demo credentials, extra accounts per role, authentication codes, an expired-subscription account when subscriptions exist, and a running back end. Guideline 2.1(a); Google Play app access instructions.
- Fix: the reviewer notes draft in `templates.md`; use placeholders, never real credentials.

### STP-013 Minimum functionality, web wrapper
- Read: root navigation, WebView or embedded-web dependencies, the number of native screens, offline behaviour, native APIs used.
- Fails (a reading): the app's main experience is one site in a WebView, a content feed or a link collection with no app-specific behaviour.
- Severity: advice. Guideline 4.2, 4.2.2. Never blocker; Apple's page does not define the line.
- Fix: say what the app does that a browser tab cannot, and put it in the review notes; native features must be reachable, not hidden.

### STP-019 Privacy policy link
- Read: settings and about screens, onboarding, store metadata if given.
- Fails when: no privacy policy link is reachable in the app. A placeholder URL is reported under STP-011.
- Severity: likely. Guideline 5.1.1(i); Play Data safety form needs a policy link.
- Fix: add the link in settings and wherever data is collected; add it in the store consoles. Whether the policy text meets any law is out of scope.

## Android

### STP-014 Target API level
- Read: `android/app/build.gradle` (or `build.gradle.kts`), `AndroidManifest.xml` `uses-sdk`, `app.json` `expo-build-properties`, Flutter, Unity and Godot Android export settings.
- Fails when: the target is below the number the live page requires for new apps and updates on today's date.
- Severity: blocker. Google Play target API level requirement.
- Fix: raise the target and read the behaviour-change list for each version crossed.
- Which number to use: read the live page first. If it cannot be fetched, use the values in `sources.md` and print their fetch date (2026-12-05). If today is after 2027-08-31 and the live page could not be fetched, do not report a finding: report "not checked: requirement may have changed". That date is this skill's own one-year staleness limit, not a Google date.

### STP-015 Restricted permissions
- Read: `AndroidManifest.xml` and any manifest from dependencies after merge if visible, `app.json` `android.permissions`.
- Fails when: `READ_MEDIA_IMAGES`, `READ_MEDIA_VIDEO`, `MANAGE_EXTERNAL_STORAGE`, SMS or call-log permissions, or `QUERY_ALL_PACKAGES` is declared and the app's core function does not need it, or a system picker would do.
- Severity: likely. Google Play permissions policy (needs a Play Console declaration).
- Fix: switch to a system picker or targeted query; or remove it (in Expo, list it in `android.blockedPermissions`); or submit the Play Console declaration, which Google requires for `MANAGE_EXTERNAL_STORAGE` and the other permissions named on the page.

### STP-016 Background location
- Read: manifest for `ACCESS_BACKGROUND_LOCATION`, iOS plist for `NSLocationAlwaysAndWhenInUseUsageDescription`, background modes, location code.
- Fails when: background access is requested for a feature that works in the foreground, or there is no declaration video plan, or the iOS always-key is present with no feature that needs it.
- Severity: likely. Google background location policy; Apple 5.1.5.
- Fix: use foreground location; or write the declaration and video steps (`templates.md`).

### STP-017 Exported components
- Read: every `activity`, `service`, `receiver`, `provider` element in the manifest.
- Fails when: a component with an intent filter has no `android:exported`, or a component is exported with no sign it must be.
- Severity: likely. Android 12 (API 31) requirement.
- Fix: set it explicitly; `true` only for what other apps must start.

### STP-018 Version and build numbers
- Read: `versionCode`, `versionName`, `CFBundleVersion`, `CFBundleShortVersionString`, `app.json` `version`, `ios.buildNumber`, `android.versionCode`, the changelog or last tag.
- Fails when: the project's own history (tags, changelog, an earlier committed value) shows `android.versionCode` or `versionCode` equal to a value already released. Google's page says you cannot upload with a `versionCode` already used.
- Severity: likely. Google Play versionCode requirement. For iOS, `CFBundleVersion` unchanged since a released build is advice only (Apple's page says the build string uniquely identifies the build).
- When the history does not show a released value, make no finding; add to "Ask the owner": "What are the last uploaded build number and versionCode?"
- Fix: bump.

## Not covered on purpose
Privacy and consumer law, policy text, store listing copy and ASO, screenshots, age ratings, export compliance, and content policy questions. Say so when the user asks.
