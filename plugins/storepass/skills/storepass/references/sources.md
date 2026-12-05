# Sources

Every rule in `rules.md` rests on the pages below. Each entry gives the page, a short quote copied from it, and the date it was fetched. Typographic quotes and dashes were changed to plain ASCII; the words are unchanged. A rule with no entry here does not exist in this skill. Store policies change: when a quote no longer matches the live page, say so in the report and treat the rule as stale.

All fetched 2026-12-05. Apple Review Guidelines page header on that date: "Last Updated: October 16, 2026".

## Apple

Guidelines: https://developer.apple.com/app-store/review/guidelines/

### STP-001 Protected resource used, purpose string missing
- https://developer.apple.com/documentation/bundleresources/information-property-list/nscamerausagedescription : "This key is required if your app uses APIs that access the device's camera."
- Same pattern, same wording, on the pages for `nsmicrophoneusagedescription` ("...access the device's microphone."), `nsphotolibraryusagedescription` ("...read or write access to the user's photo library."), `nscontactsusagedescription` ("...access the user's contacts."), `nslocationwheninuseusagedescription` ("...access the user's location information while the app is in use."), `nsfaceidusagedescription` ("...access Face ID."), `nsbluetoothalwaysusagedescription` ("...uses the device's Bluetooth interface."), `nsmotionusagedescription` ("...access the device's motion data"), `nshealthshareusagedescription` ("...access the someone's health data."), all under https://developer.apple.com/documentation/bundleresources/information-property-list/
- https://developer.apple.com/help/app-review/guideline-reference/5-1-1-purpose-strings : "If your app has a valid reason to access a resource, define a purpose string on the Info.plist that describes your app's specific use case. If it doesn't, remove references to those APIs from your app's binary."
- Guideline 5.1.1(ii): "Ensure your purpose strings clearly and completely describe your use of the data."
- The SDK point: https://developer.apple.com/help/app-review/guideline-reference/5-1-1-purpose-strings : "you're responsible for everything in your app, including SDKs, libraries, and other code from third parties."
- Where to set it in Expo: https://docs.expo.dev/guides/permissions/ : "To set permission messages, use the `ios.infoPlist` key in your app config."

### STP-002 Purpose string vague
- https://developer.apple.com/help/app-review/guideline-reference/5-1-1-purpose-strings : "A purpose string that only restates the name of the resource, or promises a general benefit without saying what your app actually does, doesn't meet the requirement."
- Same page, insufficient examples: "To use location." and "Your data will be used to provide a better experience." Clear example: "The app uses location data to determine the recommended route to your destination and provide turn-by-turn directions."
- Same page: "Write a separate purpose string for every protected resource your app requests." and "Yes. If your app supports localizations for a global audience, you must provide localized purpose strings."
- How it fails in practice: https://developer.apple.com/forums/thread/113646 (title "App Store Rejection: Camera Access Message (Guideline 5.1.1 - Legal - Privacy - Data Collection and Storage)"); Apple's wording as quoted by the poster: "to specify why the app is requesting access to the user's camera". Several posters list strings that were rejected and others approved, outcomes were inconsistent, and the thread shows no length rule.

### STP-003 Required reason API used, not declared in the privacy manifest
- https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api : "Starting May 1, 2024, apps that don't describe their use of required reason API in their privacy manifest file aren't accepted by App Store Connect."
- Same page: "If you use the API in your third-party SDK's code, then you need to report the API in your third-party SDK's privacy manifest file."
- Same page: "Your app or third-party SDK must declare one or more approved reasons that accurately reflect your use of each of these APIs"
- Same page: "For each executable or dynamic library in an app that uses a required reason API, the bundle that includes the executable or dynamic library needs to include a privacy manifest file that reports the API."
- https://developer.apple.com/documentation/bundleresources/privacy-manifest-files : "named `PrivacyInfo.xcprivacy`" and "By default, the file is named `PrivacyInfo.xcprivacy`; this is the required file name for bundled privacy manifests."
- Category keys and the APIs behind them: https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitype lists `NSPrivacyAccessedAPICategoryFileTimestamp`, `NSPrivacyAccessedAPICategorySystemBootTime`, `NSPrivacyAccessedAPICategoryDiskSpace`, `NSPrivacyAccessedAPICategoryActiveKeyboards`, `NSPrivacyAccessedAPICategoryUserDefaults`. APIs named there: file timestamps (`creationDate`, `modificationDate`, `fileModificationDate`, `contentModificationDateKey`, `creationDateKey`, `stat`, `fstat`, `lstat`, `getattrlist`), system boot time (`systemUptime`, `mach_absolute_time()`), disk space (`volumeAvailableCapacityKey`, `volumeTotalCapacityKey`, `systemFreeSize`, `systemSize`, `statfs`, `statvfs`), user defaults (`UserDefaults`).
- Reason codes, copied from the same page. The skill never picks one for the user; it names the candidates and the owner confirms which is true.
  - File timestamp: `DDA9.1` "Declare this reason to display file timestamps to the person using the device."; `C617.1` "...files inside the app container, app group container, or the app's CloudKit container."; `3B52.1` "...files or directories that the user specifically granted access to"; `0A2A.1` "...if your third-party SDK is providing a wrapper function around file timestamp API(s)" (SDKs only).
  - System boot time: `35F9.1` "...to measure the amount of time that has elapsed between events that occurred within the app"; `8FFB.1` "...to calculate absolute timestamps for events that occurred within your app"; `3D61.1` "...in an optional bug report that the person using the device chooses to submit."
  - Disk space: `85F4.1` "...to display disk space information to the person using the device."; `E174.1` "...to check whether there is sufficient disk space to write files"; `7D9E.1` "...in an optional bug report that the person using the device chooses to submit."; `B728.1` "...if your app is a health research app"
  - Active keyboards: `3EC4.1` "...if your app is a custom keyboard app"; `54BD.1` "...to present the correct customized user interface to the person using the device."
  - User defaults: `CA92.1` "Declare this reason to access user defaults to read and write information that is only accessible to the app itself."; `1C8F.1` "...apps, app extensions, and App Clips that are members of the same App Group as the app itself."; `C56D.1` "...if your third-party SDK is providing a wrapper function around user defaults API(s)" (SDKs only); `AC6B.1` "...to read the `com.apple.configuration.managed` key to retrieve the managed app configuration set by MDM"
  - Page for all five: https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitype
- How it fails in practice: Apple's own page: "Apple sends you an email reminding you to add the reason to the app's privacy manifest." Forum reports of the email (thread 748765) could not be fetched on 2026-12-05 and are not cited.

### STP-004 Tracking and App Tracking Transparency
- https://developer.apple.com/documentation/bundleresources/information-property-list/nsusertrackingusagedescription : "This key is required." and "without including the key in your target's properties in Xcode." (the sentence between them reads "Your app crashes if it attempts to use the" AppTrackingTransparency framework; the page renders the framework name as a link)
- https://developer.apple.com/documentation/apptrackingtransparency : "Your app needs to use the App Tracking Transparency framework if it collects data about people and shares it with other companies to track them across apps and websites."
- Guideline 5.1.2(i): "You must receive explicit permission from users via the App Tracking Transparency APIs to track their activity." and "Your app may not require users to enable system functionalities (such as push notifications, location services, tracking) in order to access functionality, content, use the app, or receive monetary or other compensation"
- https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacytracking : "When set to `true` you need to provide a list of internet domains in NSPrivacyTrackingDomains."
- https://developer.apple.com/documentation/bundleresources/privacy-manifest-files : "If the user has not granted tracking permission through the App Tracking Transparency framework, network requests to these domains fail and your app receives an error."
- Expo: https://docs.expo.dev/versions/latest/sdk/tracking-transparency/ : "Be sure to add NSUserTrackingUsageDescription to your Info.plist to explain how the user will be tracked." and "Otherwise, your app will be rejected by Apple."

### STP-005 SDKs Apple lists as needing a privacy manifest
- https://developer.apple.com/support/third-party-SDK-requirements/ : "You must include the privacy manifest for any SDK listed below when you submit new apps in App Store Connect that include those SDKs, or when you submit an app update that adds one of the listed SDKs as part of the update."
- Same page: "Any version of a listed SDK, as well as any SDKs that repackage those on the list, are included in the requirement."
- The skill carries no copy of the list (it changes). It reads the live page, or says it could not.

### STP-006 Privacy label and Data safety answers against the project
- https://developer.apple.com/app-store/app-privacy-details/ : "You need to identify all of the data you or your third-party partners collect, unless the data meets all of the criteria for optional disclosure listed below."
- Same page: "\"Third-party partners\" refers to analytics tools, advertising networks, third-party SDKs, or other external vendors whose code you've added to your app."
- Same page: "You're responsible for keeping your responses accurate and up to date."
- Google: https://support.google.com/googleplay/android-developer/answer/10787469 : "This includes data collected and handled through any third-party libraries or SDKs used in their apps."
- Same page: "Even developers with apps that do not collect any user data must complete this form and provide a link to their privacy policy."
- Same page: "When Google becomes aware of a discrepancy between your app behavior and your declaration, we may take appropriate action"
- Same page, data types: "Approximate location ... location provided by Android's ACCESS_COARSE_LOCATION permission." and "Precise location ... location provided by Android's ACCESS_FINE_LOCATION permission." Other categories on the page: Personal info, Financial info, Health and fitness, Messages, Photos and videos, Audio files, Files and docs, Calendar, Contacts, App activity, Web browsing, App info and performance, Device or other IDs.
- https://support.google.com/googleplay/android-developer/answer/13323374 (SDK Requirements): "All developers must complete a clear and accurate Data safety section for every app" and "you are responsible for ensuring that their third-party code and practices do not cause your app to violate"

### STP-007 Digital goods paid outside the store billing
- Guideline 3.1.1: "Apps may not use their own mechanisms to unlock content or functionality, such as license keys, augmented reality markers, QR codes, cryptocurrencies and cryptocurrency wallets, etc."
- Guideline 3.1.1: "If you want to unlock features or functionality within your app, (by way of example: subscriptions, in-game currencies, game levels, access to premium content, or unlocking a full version), you must use in-app purchase."
- Guideline 3.1.3 intro: "Apps in this section cannot, within the app, encourage users to use a purchasing method other than in-app purchase, except for apps on the United States storefront and as set forth in 3.1.1(a) and 3.1.3(a)."
- Guideline 3.1.1(a): "These entitlements are not required for developers to include buttons, external links, or other calls to action in their United States storefront apps." (3.1.3(a) repeats this for Reader apps.) Guideline 3.1.3 intro: "except for apps on the United States storefront".
- Guideline 3.1.3(e): "If your app enables people to purchase physical goods or services that will be consumed outside of the app, you must use purchase methods other than in-app purchase to collect those payments"
- Google: https://support.google.com/googleplay/android-developer/answer/9858738 (Payments): "Play-distributed apps requiring or accepting payment for access to in-app features or services, including any app functionality, digital content or goods (collectively "in-app purchases"), must use Google Play's billing system for those transactions unless Section 3, 8, or 9 applies."
- Same page: "apps may not lead users to a payment method other than Google Play's billing system. This prohibition includes, but is not limited to, leading users to other payment methods via:" ... "In-app webviews, buttons, links, messaging, advertisements, or other calls to action"
- Same page, exclusions: "payment is primarily: for the purchase or rental of physical goods"
- Context for how it fails: https://www.revenuecat.com/blog/growth/the-ultimate-guide-to-app-store-rejections : "it must use Apple's native in-app purchases for all payments collected from users."

### STP-008 Subscription disclosure and restore
- Guideline 3.1.2(c): "Before asking a customer to subscribe, you should clearly describe what the user will get for the price."
- Guideline 3.1.1: "you should make sure you have a restore mechanism for any restorable in-app purchases."
- Guideline 3.1.2(a): "Subscriptions must work on all of the user's devices where the app is available."
- https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review : "If your app offers auto-renewable subscriptions, provide a demo account with an expired subscription to enable review of the entire purchase flow."
- Google Payments page: "Developers must clearly and accurately inform users about the terms and pricing of their app or any in-app features or subscriptions offered for purchase."
- RevenueCat: https://www.revenuecat.com/blog/growth/the-ultimate-guide-to-app-store-rejections : "App Review can be very strict about ensuring that these are both prominent and legible in a paywall design."

### STP-009 Third-party login without an equivalent option
- Guideline 4.8 conditions: "the login service limits data collection to the user's name and email address;" "the login service allows users to keep their email address private as part of setting up their account; and" "the login service does not collect interactions with your app for advertising purposes without consent."
- Guideline 4.8: "Apps that use a third-party or social login service (such as Facebook Login, Google Sign-In, Log in with X, Sign In with LinkedIn, Login with Amazon, or WeChat Login) to set up or authenticate the user's primary account with the app must also offer as an equivalent option another login service with the following features:"
- Same guideline, exceptions include: "Your app exclusively uses your company's own account setup and sign-in systems." and "Your app is an education, enterprise, or business app that requires the user to sign in with an existing education or enterprise account."
- How it fails: https://developer.apple.com/forums/thread/765145 : "The app uses a third-party login service like Google or Facebook, but does not appear to offer an equivalent login option with Sign in with Apple." and "Note that Sign in with Apple meets the requirements specified in guideline 4.8." The thread has no answer from Apple on what else counts.
- Expo flag: https://docs.expo.dev/versions/latest/config/app/ : `ios.usesAppleSignIn`: "A boolean indicating if the app uses Apple Sign-In."
- Entitlement: https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.applesignin : "An entitlement that lets your app use Sign in with Apple."
- Expo rejection summary: https://expo.dev/articles/shipping-to-the-app-stores/app-store-rejection-reasons : "A second login option that limits data to name and email"

### STP-010 Account deletion
- Guideline 5.1.1(v): "If your app supports account creation, you must also offer account deletion within the app."
- https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion : "only offering to temporarily deactivate or disable an account is insufficient." and "Apps not operating in highly regulated industries should not require people to make a phone call, send an email, use a chat support flow, or go through other support flows." and "People should have the option to delete automatically generated accounts"
- Same page, Sign in with Apple: "Apps that support Sign in with Apple should use the Sign in with Apple REST API to revoke user tokens."
- Same page, subscriptions: "notify them that billing will continue through Apple and ask them to cancel their subscription before continuing."
- Google: https://support.google.com/googleplay/android-developer/answer/13327111 : "provide users with an in-app path to delete their app accounts and associated data; and provide a web link resource where users can request app account deletion and associated data deletion."
- Same page: "If your app offers account creation in any part of the app experience, then you still need to offer app account deletion even if some features can be accessed without an account."
- Same page: "If there are issues with your answers to the Data deletion questions in your Data safety form, new submissions and app updates will be rejected in Play Console." and "You can temporarily proceed with app and Data safety form updates by clearing your responses to the Data deletion questions."

### STP-011 Placeholder and temporary content
- Guideline 2.1(a): "placeholder text, empty websites, and other temporary content should be scrubbed before submission."
- Same: "should be final versions with all necessary metadata and fully functional URLs included"
- Same: "We will reject incomplete app bundles and binaries that crash or exhibit obvious technical problems."
- RevenueCat: "Make sure there is no placeholder content in your application before submitting to App Review."

### STP-012 Reviewer access (demo account, access instructions)
- Guideline 2.1(a): "include demo account info (and turn on your back-end service!) if your app includes a login."
- https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review : "Enter a username and password that work at the time of submission. Credentials that expire or change before your review starts may result in the submission being rejected." and "If your app requires an authentication code in addition to or instead of login credentials, include it in the Notes field in advance."
- Guideline 2.1(a): "you may include a built-in demo mode in lieu of a demo account with prior approval by Apple."
- Google: https://support.google.com/googleplay/android-developer/answer/9859455 : "If your entire app or parts of your app are restricted based on login credentials, sign in details, memberships, location, or other forms of authentication, you must provide all required details to enable access to your app."

### STP-013 Minimum functionality, web wrapper
- Guideline 4.2: "Your app should include features, content, and UI that elevate it beyond a repackaged website."
- Guideline 4.2.2: "Other than catalogs, apps shouldn't primarily be marketing materials, advertisements, web clippings, content aggregators, or a collection of links."
- Expo: https://expo.dev/articles/shipping-to-the-app-stores/app-store-rejection-reasons : "Product work on the core feature, not extra screens"
- What counts as "repackaged website" is the skill's reading, not Apple's definition. Findings under this id are never graded blocker.

### STP-014 Target API level
- https://developer.android.com/google/play/requirements/target-sdk : "Starting August 31 2026: New apps and app updates must target Android 16 (API level 36) or higher to be submitted to Google Play; except for Wear OS and Android Automotive OS apps, which must target Android 15 (API level 35) or higher, and Android TV and Android XR apps, which must target Android 14 (API level 34) or higher."
- Same page: "If you need more time to update your app, you'll be able to request an extension to November 1, 2026."
- Same page: "Existing apps must target Android 15 (API level 35) or higher to remain available to new users on devices running Android OS higher than your app's target API level."
- Same page, where to read it: "you can confirm or change the current value of `targetSdkVersion` in your app's Gradle file ... Alternatively, you can use the `android:targetSdkVersion` attribute in the manifest file"
- Expo: https://docs.expo.dev/versions/latest/sdk/build-properties/ : `android.targetSdkVersion`: "Override the default `targetSdkVersion` version number in **build.gradle**."
- Also check the Play Console Help twin, https://support.google.com/googleplay/android-developer/answer/11926878 (same dates). The date table moves every year: always compare today's date with the live page. The 2027-08-31 limit in the rule is this skill's own, not Google's.

### STP-015 Restricted Android permissions
- https://support.google.com/googleplay/android-developer/answer/9888170 : "Apps that target Android 13 or higher (API level 33+) may only request the READ_MEDIA_IMAGES and READ_MEDIA_VIDEO permissions if system pickers (like the Android Photo Picker) are not sufficient for your app to provide core functionality."
- Same page: "Apps that still request the MANAGE_EXTERNAL_STORAGE permission must submit a Play Console declaration to demonstrate access needs for device storage and why alternatives would not suffice."
- Same page: "Apps that target Android 11 or higher (API level 30+) may only request the MANAGE_EXTERNAL_STORAGE permission if platform intents (like Storage Access Framework), are not sufficient for your app to provide core functionality."
- Same page: "Your app must be the designated default handler for SMS, Phone, or Assistant to request these permissions." and "This includes placeholder text in the manifest."
- Same page: "You may not use QUERY_ALL_PACKAGES if your app can operate with a more targeted scoped package visibility declaration"
- Expo removal key: https://docs.expo.dev/versions/latest/config/app/ : `android.blockedPermissions`: "List of permissions to block in the final `AndroidManifest.xml`."

### STP-016 Background location
- Google: https://support.google.com/googleplay/android-developer/answer/9799150 : "If your app requests access to the location in the background but it's not important to the app's core functionality, you must remove it from your app and/or implement location access in the foreground"
- Same page: "If your app bundle or APK targets Android 10 or newer (SDK level 29 or higher) and contains ACCESS_BACKGROUND_LOCATION permission in the manifest, you'll be directed to complete details on location usage." and a required video: "Provide a link to a short video that clearly demonstrates the location-based feature being used in your app" and "Recommended video length: 30 seconds or shorter."
- Apple: https://developer.apple.com/documentation/bundleresources/information-property-list/nslocationalwaysandwheninuseusagedescription : "Use this key if your iOS app accesses location information while running in the background. If your app only needs location information when in the foreground, use NSLocationWhenInUseUsageDescription instead."
- Guideline 5.1.5: "Use Location Services in your app only when it is directly relevant to the features and services provided by the app."

### Background location declaration (output section, templates.md)
- https://support.google.com/googleplay/android-developer/answer/9799150 : "If your app bundle or APK targets Android 10 or newer (SDK level 29 or higher) and contains ACCESS_BACKGROUND_LOCATION permission in the manifest, you'll be directed to complete details on location usage."
- Same page: "Be sure to include in your video the prominent disclosure dialog that gets shown to users." and "It also needs to show the steps necessary to encounter and enable this feature in-app."
- Same page: "If you use location in the background of your app, you must communicate this clearly to users both in your app and on its store listing page."
- Same page: "If your app requests access to the location in the background but it's not important to the app's core functionality, you must remove it from your app and/or implement location access in the foreground"

### STP-017 Exported components
- https://developer.android.com/google/play/requirements/target-sdk : "If your app contains activities, services, or broadcast receivers that use intent filters, you must explicitly declare the android:exported attribute for these components." (listed under "Migrate from Android 11 (API level 30) to Android 12 (API level 31)")
- https://developer.android.com/guide/topics/manifest/activity-element : "If an activity in your app includes intent filters, set this element to "true" to let other apps start it." and "If "false", the activity can be launched only by components of the same application"
- Whether a component should be exported is a design call; the finding only reports a missing attribute or an exported component with no reason visible.

### STP-018 Version and build numbers
- https://developer.android.com/studio/publish/versioning : "You can't upload an APK to the Play Store with a versionCode you have already used for a previous version." and "make sure that each successive release of your app uses a greater value."
- Expo: https://docs.expo.dev/versions/latest/config/app/ : `android.versionCode`: "Increment by one for each release. Must be a positive integer." and `ios.buildNumber`: "Corresponds to `CFBundleVersion` and must match Apple's specified format."
- Apple: https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleversion : "The version of the build that identifies an iteration of the bundle." and https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds : "The build string is used to uniquely identify the build throughout the system."
- The skill cannot see what the store already holds. It reports the current numbers and asks the user for the last uploaded ones.

### STP-019 Privacy policy link
- Guideline 5.1.1(i): "All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner."
- Google Data safety page: "Ensure that you've added a privacy policy; this is required to complete the Data safety form and have your data safety information shown to users."
- What the policy must say is not checked here.

### Reviewer notes (output section 4)
- Guideline 2.3.1(a): "All new features, functionality, and product changes must be described with specificity in the Notes for Review section of App Store Connect (generic descriptions will be rejected) and accessible for review."
- Guideline 2.1(b): "If any configured in-app purchase items cannot be found or reviewed in your app, explain the reason in your review notes."
- Complete-review page: "If your app has multiple account types, such as administrative and general user accounts, use the Notes field to add additional credentials for each type."
- Google: "Use the 'Any other instructions' field to let us know if there is anything special about your login mechanisms, such as using a one-time password, multi-factor authentication, or logins with more than two fields."

## Real rejection reports used in `rejections.md`
- https://developer.apple.com/forums/thread/765145 (4.8, quoted above).
- https://developer.apple.com/forums/thread/113646 (5.1.1 camera purpose string, quoted above).
- https://expo.dev/articles/shipping-to-the-app-stores/app-store-rejection-reasons (a table of guideline, reason and fix).
- https://www.revenuecat.com/blog/growth/the-ultimate-guide-to-app-store-rejections (3.1.x, 5.1.1, 2.1 guidance).
- https://support.google.com/googleplay/android-developer/answer/13323374 (Google, Data safety and SDKs).

Pages tried and not usable on 2026-12-05: Apple Developer Forums threads 748765 and 806726 (HTTP 429). Nothing from them is cited.
