# Platform links

Add only the platforms that need a different link. Each field takes a complete native deep link that opens the same item in the app for that OS, not an app name, a scheme alone, or a browser URL. For example, use `myapp://open/item/123` and put the HTTPS destination separately in **Web URL**. Verify the link format with the app vendor or an actual device; an OS label does not prove the app supports the URL.

App Hopper uses the browser’s signals locally. The supported targets are Windows, macOS, Linux, ChromeOS, iOS, iPadOS, and Android:

- [User-Agent Client Hints](https://developer.mozilla.org/en-US/docs/Web/API/NavigatorUAData/platform) can identify the OS but aren’t available in all browsers. When needed, App Hopper looks for OS tokens in the [user agent](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Browser_detection_using_the_user_agent); an Android or ChromeOS token takes precedence over generic Linux.
- [Safari on iPad](https://webkit.org/blog/9674/new-webkit-features-in-safari-13/#desktop-class-browsing-on-ipad) can send a Mac user agent. App Hopper recognizes an explicit iPad signal or uses a Mac user agent and platform with multiple [touch points](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints) as a best-effort iPadOS signal.
- We don't target phone vs. tablet, desktop vs. mobile, device models, or OS versions. Desktop modes, privacy settings, and in-app browsers can hide or change OS information. If the reported signals don’t resolve to a supported OS, only the general app URL, if provided, is tried. The web option remains available if included. App Hopper can’t tell whether the app is installed or opened.

## Evidence for different native links

- **Google Maps Street View:** Google's [iOS scheme](https://developers.google.com/maps/documentation/urls/ios-urlscheme) and [Android intent](https://developer.android.com/guide/components/google-maps-intents?hl=en) use the same example coordinates with different native formats. The Android example calls the Maps app from Android code, not from a browser. Google's [universal HTTPS URLs](https://developers.google.com/maps/documentation/urls/get-started) remain the recommended default.
- **Zoom:** A [developer forum example](https://devforum.zoom.us/t/document-the-windows-protocol-zoomus-url/88522/2) reports different legacy join schemes in desktop and mobile contexts. [Zoom's iOS SDK docs](https://developers.zoom.us/docs/meeting-sdk/ios/resource/launch-zoom-client-from-your-app/) corroborate the iOS scheme, not its exact-meeting parameters. Verify the intended client before sharing a native link.
- **Microsoft Remote Desktop:** [Microsoft's URI docs](https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remote-desktop-uri) distinguish Windows Desktop `ms-rd:` from the macOS/iOS/Android `rdp://` clients. The documented commands don't provide a same-desktop pair; there is no App Hopper template for this.
