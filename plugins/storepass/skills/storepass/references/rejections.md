# Rejection text to guideline and fix

Match by the guideline number in the message first. Use the quoted lines to confirm. If the message has no number, match on the quoted text, then on the section titles. Sources for every line are in `sources.md`.

| Message cites or says | Guideline / policy | Rule | The exact fix |
|---|---|---|---|
| "to specify why the app is requesting access to the user's camera" (Apple forums, thread 113646), or any "purpose string" text | 5.1.1 (ii) | STP-001, STP-002 | Name the feature and what the app does with the data, one sentence, per resource. Check the key exists for every resource the code or an SDK touches. |
| "The app uses a third-party login service like Google or Facebook, but does not appear to offer an equivalent login option with Sign in with Apple." (Apple forums, thread 765145) | 4.8 | STP-009 | Add an equivalent login service meeting the three limits, or state which listed exception applies. |
| Mentions demo account, credentials, sign-in failed, "information needed" | 2.1(a) | STP-012 | Working credentials in App Review Information, back end on, authentication code in Notes, extra accounts per role, an expired-subscription account if subscriptions exist. |
| Placeholder text, empty site, crash, broken link | 2.1(a) | STP-011 | Replace placeholders, test the release build on a device, fix URLs. |
| In-app purchases not found or not working | 2.1(b) | STP-008 | Make every configured item reachable, or explain why not in the review notes. |
| New feature not described, generic notes | 2.3.1(a) | none (reviewer notes) | Rewrite the notes with specific features and paths. |
| Unlocking features by a code, QR code, web checkout | 3.1.1 | STP-007 | Use in-app purchase, or name the exception that applies. |
| Link or button to a website purchase | 3.1.3, 3.1.1(a) | STP-007 | Remove it unless an entitlement or the storefront rule allows it. |
| Subscription terms or price unclear; no restore | 3.1.2(c), 3.1.1 | STP-008 | Price, period and benefit beside the button; a visible restore action. |
| "repackaged website", "not sufficiently different from a mobile browsing experience" | 4.2 | STP-013 | Explain and ship what the app does that a browser cannot; do not add screens for their own sake. |
| Missing privacy policy | 5.1.1(i) | STP-019 | Link in the console and in the app. |
| Account deletion | 5.1.1(v) | STP-010 | In-app delete action for the account and its data. |
| Tracking, App Tracking Transparency | 5.1.2(i) | STP-004 | Usage key, prompt before tracking, no feature gated on consent. |
| Location used without a clear need | 5.1.5 | STP-016, STP-001 | Use only for a feature that needs it; purpose string says which. |
| Email or upload warning about required reason API or privacy manifest | privacy manifest pages | STP-003, STP-005 | Declare the category with a true reason; update SDKs that ship no manifest. |
| 2.3 metadata, 4.3 spam, anything else | various | none | No Storepass rule. Say so; do not guess. |
| Google: Data safety form does not match behaviour or SDK data | Data safety, SDK requirements | STP-006 | Declare what the SDKs and the app send, or remove the SDK; update the privacy policy to match. |
| Google: Data deletion answers have issues | account deletion requirement | STP-010 | Fix the Data deletion answers and the web link, or temporarily clear them as the Google page allows. |
| Google: target API level | target API level requirement | STP-014 | Raise the target. |
| Google: payments, links to other payment methods | Payments | STP-007 | Use Play billing for digital goods; remove the call to action. |
| Google: permission declaration, background location, SMS | Permissions / location | STP-015, STP-016 | Declaration form and video, or remove the permission. |

## Written-up cases used

- Camera purpose string, Apple forums thread 113646: the poster lists strings that were rejected and others approved; short strings that name the user's action were approved, and the page gives no rule beyond Apple's wording.
- 4.8, Apple forums thread 765145: an e-learning app with Google and Facebook sign-in plus its own sign-up was rejected; the thread has no answer on what counts as "equivalent".
- Expo's rejection table lists, for each guideline, the usual cause and the fix used above.
- Google: the SDK requirements page says the developer is responsible for the accuracy of the label and for third-party code.
