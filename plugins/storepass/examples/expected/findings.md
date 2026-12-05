# Expected findings for examples/planted

Written by hand from reading the planted files. It is not a recorded model run. A real run can differ in wording and order. A run that misses a finding, adds one with no evidence, or raises a rule above its severity does not match.

Scope: iOS + Android (Expo project with native folders present) - 15 files read.

Each heading is `id  severity  file:line`. The `Anchor` text must appear on that line.

### STP-001  blocker  ios/Planted/Scanner.swift:5
- Anchor: `AVCaptureDevice`
- Guideline: 5.1.1(ii)
- Why: the video capture device is opened, and `Info.plist` has no `NSCameraUsageDescription`.

### STP-002  likely  ios/Planted/Info.plist:10
- Anchor: `To use location.`
- Guideline: 5.1.1(ii)
- Why: the string is Apple's own example of an insufficient one. Line 12 is the same problem: "Your data will be used to provide a better experience."

### STP-003  blocker  ios/Planted/Settings.swift:5
- Anchor: `UserDefaults`
- Guideline: privacy manifest, required reason API
- Why: `UserDefaults` here and `.modificationDate` at line 10 are required-reason APIs. `PrivacyInfo.xcprivacy` declares only the disk space category, and with an empty reason list (`ios/Planted/PrivacyInfo.xcprivacy:17`), which also fires on its own.

### STP-004  blocker  ios/Planted/Tracking.swift:4
- Anchor: `requestTrackingAuthorization`
- Guideline: 5.1.2(i)
- Why: the prompt is called and `Info.plist` has no `NSUserTrackingUsageDescription`; the app crashes at the call.

### STP-005  advice  ios/Podfile.lock:2
- Anchor: `FBSDKCoreKit`
- Guideline: Apple third-party SDK requirements
- Why: FBSDKCoreKit, FBSDKLoginKit, GoogleSignIn and OneSignal appear on Apple's list; the pods are not installed here, so a manifest cannot be seen. Verify after a build.

### STP-006  likely  ios/Planted/PrivacyInfo.xcprivacy:9
- Anchor: `NSPrivacyCollectedDataTypes`
- Guideline: App Privacy details, Play Data safety
- Why: the collected data array is empty while the project sends an email address to its own server (`src/auth.ts:2`) and includes Google, Facebook and OneSignal SDKs (`ios/Podfile.lock`). Output a draft table with a row for Email address (Personal info) and a row per SDK, the SDK rows saying "copy the vendor's disclosure". Location is not a row: `ACCESS_FINE_LOCATION` at `AndroidManifest.xml:2` has no code that reads or sends location.

### STP-007  blocker  src/Paywall.tsx:7
- Anchor: `Linking.openURL`
- Guideline: 3.1.1; Google Play Payments
- Why: the screen offers "Unlock unlimited recipes" and the button opens a web checkout; no store billing path exists. Blocker for Google Play and for Apple outside the United States storefront; see the storefront question below.

### STP-008  likely  src/Paywall.tsx:7
- Anchor: `Subscribe`
- Guideline: 3.1.2(c), 3.1.1
- Why: the button shows no price or period, and no restore action exists anywhere in `src/`.

### STP-009  blocker  src/LoginScreen.tsx:5
- Anchor: `GoogleSignin.signIn`
- Guideline: 4.8
- Why: Google (line 5) and Facebook (line 9) sign-in, no Sign in with Apple, no `usesAppleSignIn` in `app.json`, no equivalent service.

### STP-010  blocker  src/auth.ts:1
- Anchor: `createAccount`
- Guideline: 5.1.1(v); Google account deletion requirement
- Why: accounts are created in the app; `src/AccountScreen.tsx:7` offers only sign out; no delete action or web link.

### STP-011  likely  src/AboutScreen.tsx:6
- Anchor: `Lorem ipsum`
- Guideline: 2.1(a)
- Why: placeholder text, and the privacy policy link at line 7 points to `example.com`. The checkout link at `src/Paywall.tsx:7` and the API host at `src/auth.ts:2` also use `example.com` hosts, which are not functional URLs.

### STP-014  blocker  android/app/build.gradle:6
- Anchor: `targetSdkVersion 34`
- Guideline: Google Play target API level requirement
- Why: below the level required for new apps and updates on the fetch date in `sources.md`.

### STP-015  likely  android/app/src/main/AndroidManifest.xml:4
- Anchor: `READ_SMS`
- Guideline: Google Play permissions policy
- Why: a pantry app is not the default SMS handler. Line 5 `MANAGE_EXTERNAL_STORAGE` has no sign of a need.

### STP-016  likely  android/app/src/main/AndroidManifest.xml:3
- Anchor: `ACCESS_BACKGROUND_LOCATION`
- Guideline: Google Play background location; Apple 5.1.5
- Why: no background feature exists in the project; iOS has the always key (`Info.plist:11`) for the same reason. Needs a declaration and video if kept.

### STP-017  likely  android/app/src/main/AndroidManifest.xml:7
- Anchor: `MainActivity`
- Guideline: Android 12 exported requirement
- Why: the activity (and the receiver at line 13) have an intent filter and no `android:exported`.

## Ask the owner
- STP-004: do FBSDKCoreKit, FBSDKLoginKit, GoogleSignIn and OneSignal (`ios/Podfile.lock`) use data for tracking as Apple defines it? `NSPrivacyTracking` is false at `ios/Planted/PrivacyInfo.xcprivacy:6`.
- STP-007: which storefronts is the app released in? The checkout link is a blocker outside the United States storefront on Apple and on Google Play.
- STP-012: the app needs sign-in (`src/auth.ts:1`). Do the review notes carry demo credentials, extra accounts per role, authentication codes, an expired-subscription account and a running back end?
- STP-018: `versionName` 2.0.0 with `versionCode` 1 and build number 1; the project has no history to show a reused value. What were the last uploaded build number and `versionCode`?

## Not reported
- STP-013: native screens exist; nothing suggests a web wrapper.
- STP-019: a privacy policy link is reachable at `src/AboutScreen.tsx:7`; its placeholder host is reported under STP-011.

Storepass: 7 blocker, 7 likely, 1 advice, 4 to confirm. Read-only; nothing was run or changed. A reading of the project, not a promise of approval.
