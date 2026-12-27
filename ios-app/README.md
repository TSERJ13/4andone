# 4and.one – iOS app (Capacitor shell)

A native wrapper that opens https://www.4and.one (the live site), so website updates reach the app without a new build. Built with Capacitor 7 and Swift Package Manager (no CocoaPods).

Bundle ID: `one.and4.music` · Name: `4and.one` · Background audio enabled · Splash screen: black with logo.

## Build on a Mac (Xcode 15+)

```bash
cd ios-app
npm install            # the Xcode project reads Capacitor from node_modules
npx cap sync ios
open ios/App/App.xcodeproj
```

In Xcode:
1. Select the **App** target → **Signing & Capabilities** → choose your **Team** (Apple Developer account). Keep the bundle ID `one.and4.music` (or change it, then register the same ID in App Store Connect).
2. Device: **Any iOS Device (arm64)** → menu **Product → Archive**.
3. In the Organizer: **Distribute App → App Store Connect → Upload**.

## App Store Connect → TestFlight (external testing)

1. App Store Connect → **My Apps → +** → New App (iOS, name `4and.one`, bundle ID `one.and4.music`).
2. Wait for the uploaded build to finish processing (TestFlight tab).
3. **External Testing** → create a group → add the build → fill **Test Information**: description, feedback email, contact info, privacy policy URL, and **demo access** for the reviewer (the site signs in with Telegram, so provide a test account or an explanation).
4. Submit for **Beta App Review** (first build of each version only).
5. When approved: group → **Public Link** → set the tester limit (max 10 000) → share the link. Testers install the TestFlight app, then 4and.one. Builds expire after 90 days; upload a new one before that.

Increase **Build** (Xcode target → General) for every new upload.
