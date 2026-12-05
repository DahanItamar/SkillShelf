# Rules

Each rule: id, what to read, the failing shape, severity, the official reference, the fix. Quotes and URLs are in `sources.md` under the same id. Severity meaning:

- **blocker**: the cited page says the store will not accept or will reject this.
- **likely**: reviewers cite it, but the page leaves room for judgement, or the project alone cannot prove the failure.
- **advice**: good practice; the source is thin or the call is a reading, not a policy statement.

A finding with no file:line evidence is not a finding. If the answer lives in a store console (privacy answers, demo account, last uploaded build number), list it under "Ask the owner" instead.

## iOS

### STP-001 Protected resource used, purpose string missing
- Read: `Info.plist` (or `app.json` `expo.ios.infoPlist`, config plugin options), the Swift/Objective-C/JS/Dart source and the dependency list.
- Fails when: code or a dependency uses an API that reaches camera, microphone, photo library, contacts, location, Face ID, Bluetooth, motion or health data, and the matching key is absent or empty. Keys: `NSCameraUsageDescription`, `NSMicrophoneUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSContactsUsageDescription`, `NSLocationWhenInUseUsageDescription`, `NSLocationAlwaysAndWhenInUseUsageDescription`, `NSFaceIDUsageDescription`, `NSBluetoothAlwaysUsageDescription`, `NSMotionUsageDescription`, `NSHealthShareUsageDescription`.
- The reverse also counts: a key present for a resource nothing uses is advice (remove it, and the dependency that pulled in the API).
- Severity: blocker. Guideline 5.1.1(ii).
- Fix: add one purpose string per resource, written as in STP-002; or remove the API reference.

### STP-002 Purpose string vague
- Read: every `*UsageDescription` value, in every localization the project ships.
- Fails when: the string only restates the resource ("To use location."), promises a general benefit with no feature, is a placeholder, is identical across resources, or exists in one language while the app ships several.
- Severity: likely. Guideline 5.1.1(ii).
- Fix: one sentence, active voice, naming the feature and what the app does with the data. Offer a rewrite built from the feature the code shows. Never invent a feature the code does not have.

### STP-003 Required reason API used, not declared
- Read: `PrivacyInfo.xcprivacy` in every bundle that holds an executable or dynamic library (app, extensions, frameworks); source for the APIs in the five categories (user defaults, file timestamps, system boot time, disk space, active keyboards); `Podfile.lock`, Swift package lock, and `ios/` folders of dependencies.
- Fails when: an API from a category is called in the project's own code and `NSPrivacyAccessedAPITypes` has no entry for that category, or the entry has an empty or unsuitable reason list, or no `PrivacyInfo.xcprivacy` exists at all.
- Severity: blocker. Apple privacy manifest and required reason API pages (no App Review guideline number).
- Fix: add a dictionary with `NSPrivacyAccessedAPIType` and `NSPrivacyAccessedAPITypeReasons`. Quote the candidate reason text from the Apple page and let the owner choose; do not choose for them. Dependencies must carry their own manifest; report one that does not under STP-005.

### STP-004 Tracking and the App Tracking Transparency prompt
- Read: `Info.plist` for `NSUserTrackingUsageDescription`, source for `requestTrackingAuthorization`, `PrivacyInfo.xcprivacy` for `NSPrivacyTracking` and `NSPrivacyTrackingDomains`, `app.json` plugins (for example `expo-tracking-transparency`).
- Fails when: the ATT framework is called and the usage key is absent (the app crashes); or `NSPrivacyTracking` is true with no domains; or advertising or cross-company data sharing is present and no prompt exists; or any feature is blocked until tracking is allowed.
- Severity: blocker. Guideline 5.1.2(i).
- Fix: add the key with a specific string, call the prompt before any tracking, list the tracking domains, and keep every feature usable when the user declines tracking.
- Deciding whether an SDK "tracks" is the owner's call; list the evidence (ad SDK, shared identifiers) and ask.

### STP-005 SDKs Apple lists as needing a privacy manifest
- Read: `Podfile.lock`, `Package.resolved`, `pubspec.lock`, `package.json`, `Cartfile`. Read the live Apple SDK list.
- Fails when: a listed SDK (or a wrapper that repackages one) is present and the build folder or the SDK's source folder has no `PrivacyInfo.xcprivacy`, or the version predates its manifest.
- Severity: likely when a missing manifest is seen; advice when the project folder cannot show it (dependencies not installed).
- Fix: update the SDK to a version that ships a manifest; confirm after a build by checking the bundle.

### STP-006 Privacy label and Data safety answers against the project
- Read: permissions (manifest and plist), SDK list, network code, login code, `PrivacyInfo.xcprivacy` `NSPrivacyCollectedDataTypes`.
- Fails when: the project shows a data type collected (location permission with a network upload path, an account with email, contacts access, an advertising or analytics SDK) and the draft answers, an existing `PrivacyInfo.xcprivacy`, or a pasted form screenshot omit it.
- Severity: likely.
- Output: the draft table in `templates.md`. Every row cites the project evidence. For an SDK, the row says "SDK present: copy its published data disclosure" and never states what the SDK collects.
- Fix: complete the App Store Connect App Privacy answers and the Play Data safety form to match; record the pairing so the next update starts from it.

### STP-009 Third-party login without an equivalent option
- Read: login screens, auth dependencies (Google, Facebook, other social login), `ios.usesAppleSignIn`, `com.apple.developer.applesignin` in the entitlements file.
- Fails when: a third-party or social login sets up or authenticates the primary account and no other login service meeting the guideline's three limits is offered, and none of the guideline's listed exceptions applies.
- Severity: blocker. Guideline 4.8.
- Fix: offer Sign in with Apple or another service that limits data to name and email, lets the user hide the email, and does not track for advertising without consent. State which exception applies if one does.

## Both stores

### STP-007 Digital goods paid outside the store billing
- Read: paywall and checkout code, links opened from purchase screens, payment SDKs, the purchase/billing dependency.
- Fails when: features, content, credits or subscriptions are unlocked by a web checkout, card form, coupon code or crypto, or a button or link sends the user to one, and no store billing path exists. Physical goods and services consumed outside the app are not this finding.
- Severity: blocker. Guideline 3.1.1 (3.1.3 exceptions, 3.1.1(a) for entitled links); Google Payments policy.
- Fix: route the unlock through the store billing; remove the link; or name the exception that applies and where the project proves it. Check the storefront-specific text in 3.1.1(a) before calling it blocker.

### STP-008 Subscription disclosure and restore
- Read: paywall screen, purchase code, restore code.
- Fails when: a subscribe button is shown with no price, period or what the user gets; or purchasable items exist and no restore action is reachable; or the subscription only works on one device.
- Severity: likely. Guideline 3.1.2(c), 3.1.1; Google Payments policy on terms and pricing.
- Fix: show price, period and benefit next to the button, add a visible restore action, and prepare an expired-subscription demo account (STP-012).

### STP-010 Account deletion
- Read: sign-up code, settings and profile screens, the account API client.
- Fails when: accounts can be created in the app and no in-app route starts deletion; or the only option is deactivate, a support email, a phone call or a chat; or Sign in with Apple tokens are not revoked on deletion; or there is no web link for Google's form.
- Severity: blocker. Guideline 5.1.1(v); Google Play account deletion requirement.
- Fix: add a clearly labelled delete action in account settings; delete the account record and associated personal data; warn about active subscriptions; provide the web link and fill the Play "Data deletion" questions.

### STP-011 Placeholder and temporary content
- Read: UI strings, assets, config, store listing text if present, URLs.
- Fails when: lorem ipsum, "TODO", "coming soon" on a reachable screen, sample data shown as real, `example.com` or localhost or staging URLs in the release configuration, empty web pages, links that cannot work.
- Severity: likely. Guideline 2.1(a).
- Fix: replace or remove; hide unfinished screens behind code that does not ship.

### STP-012 Reviewer access
- Read: auth code, route guards, onboarding, the review notes if given.
- Fails when: parts of the app need sign-in, membership, a code, a location, hardware or a live back end, and the project gives no sign that credentials or instructions were prepared.
- Severity: blocker for an app that cannot be used without sign-in, since a reviewer cannot proceed; list as "Ask the owner" because credentials live in the consoles. Guideline 2.1(a); Google Play app access instructions.
- Fix: the reviewer notes draft in `templates.md`; use placeholders, never real credentials.

### STP-013 Minimum functionality, web wrapper
- Read: root navigation, WebView or embedded-web dependencies, the number of native screens, offline behaviour, native APIs used.
- Fails (a reading): the app's main experience is one site in a WebView, a content feed or a link collection with no app-specific behaviour.
- Severity: advice. Guideline 4.2, 4.2.2. Never blocker; Apple's page does not define the line.
- Fix: say what the app does that a browser tab cannot, and put it in the review notes; native features must be reachable, not hidden.

### STP-019 Privacy policy link
- Read: settings and about screens, onboarding, store metadata if given.
- Fails when: no privacy policy link is reachable in the app, or the URL is a placeholder.
- Severity: likely. Guideline 5.1.1(i); Play Data safety form needs a policy link.
- Fix: add the link in settings and wherever data is collected; add it in the store consoles. Whether the policy text meets any law is out of scope.

## Android

### STP-014 Target API level
- Read: `android/app/build.gradle` (or `build.gradle.kts`), `AndroidManifest.xml` `uses-sdk`, `app.json` `expo-build-properties`, Flutter, Unity and Godot Android export settings.
- Fails when: the target is below the number the live page requires for new apps and updates on today's date.
- Severity: blocker. Google Play target API level requirement.
- Fix: raise the target and read the behaviour-change list for each version crossed. Read the live page for today's number; the dates in `sources.md` are the ones fetched on 2026-12-05.

### STP-015 Restricted permissions
- Read: `AndroidManifest.xml` and any manifest from dependencies after merge if visible, `app.json` `android.permissions`.
- Fails when: `READ_MEDIA_IMAGES`, `READ_MEDIA_VIDEO`, `MANAGE_EXTERNAL_STORAGE`, SMS or call-log permissions, or `QUERY_ALL_PACKAGES` is declared and the app's core function does not need it, or a system picker would do.
- Severity: likely. Google Play permissions policy (needs a Play Console declaration).
- Fix: switch to a system picker or targeted query; or remove with `tools:node="remove"` / `android.blockedPermissions`; or prepare the declaration.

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
- Fails when: the numbers equal the last released ones in the project's own history, or iOS and Android versions disagree with no reason.
- Severity: likely. Google Play versionCode requirement; App Store Connect build upload page.
- Fix: bump; ask the owner for the last uploaded numbers, since the stores hold them and the project may not.

## Not covered on purpose
Privacy and consumer law, policy text, store listing copy and ASO, screenshots, age ratings, export compliance, and content policy questions. Say so when the user asks.
