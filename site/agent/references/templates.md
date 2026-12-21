# App Hopper format sources

Generated from `site/src/templates.js`. Sources document formats, not successful native launches. Examples are fictional. Native handoff still needs verification on the intended device, app version, and account.

## Notion

- For an actual copied workspace page URL, replace only https: with notion:. Current canonical links use app.notion.com/p/{page-id}; legacy notion.so and www.notion.so workspace page links also work. Preserve the original path, query, view, fragment, and existing escapes in both destinations.
- Do not convert marketing/help pages, notion.site or custom-domain published sites, Notion Mail, or Notion Calendar. Do not derive a page ID from a database or data-source ID. Use the actual page link.
- Native opening needs an installed handler, the correct account, and browser permission. There is no universal mobile handoff promise. App Hopper does not grant workspace access.

- [Notion developer changelog](https://developers.notion.com/page/changelog): June 2026 canonical page URL change to app.notion.com/p.
- [Create links and backlinks](https://www.notion.com/help/create-links-and-backlinks): Copy page links and account/access requirements.
- [Deployed Notion client](https://app.notion.com/_assets/app-8d978fb8a81e3193.js): Vendor client maps HTTPS and notion protocols by scheme substitution. Source evidence, not a universal native contract.
- [Native Notion page links](https://thomasjfrank.com/how-to-share-notion-links-that-open-directly-in-the-app/): Secondary documentation of scheme-only substitution for workspace pages.

## Todoist

- Use the current opaque v2 task ID as a string, not a numeric-only field. The task action has exactly one nonempty id and no other action parameters. Use the same ID for the HTTPS task path, encoding each inner component before the outer field.
- This template opens existing tasks only. Do not use addtask, openquickadd, search, filters, or labels. Project web mapping is outside this template. Do not silently translate old numeric IDs, call an authenticated mapping API, or guess a new ID.
- Todoist documents desktop 9.2.0+ and Android/iOS support. The app, correct account, and permission to access that task are still required.

- [Todoist URL schemes](https://developer.todoist.com/api/v1/url-schemes.md): Task action and platform/version support.
- [Migrating from v9](https://developer.todoist.com/api/v1/migrating-from-v9.md): Current web task URL and opaque IDs.
- [Todoist IDs](https://developer.todoist.com/api/v1/ids.md): Treat IDs as strings, not numbers.

## Spotify

- Prefer the actual Spotify uri and external_urls.spotify when supplied. Otherwise use the same content type and case-sensitive nonempty base62 ID in both destinations. The native URI is opaque: spotify:track:{id}, not spotify://track/{id}.
- Supported types are track, album, artist, playlist, show, and episode only. Local files, search, playback commands, user/profile links, and legacy multipart URIs are outside this template.
- Opening content is not a playback guarantee. The installed client, account, region, and browser policy still matter. The HTTPS fallback may itself offer or trigger app handoff.

- [Spotify URIs and IDs](https://developer.spotify.com/personal/documentation/web-api/concepts/spotify-uris-ids): Opaque native URI and HTTPS content URL formats.
- [iOS content linking](https://developer.spotify.com/personal/documentation/ios/tutorials/content-linking): Installed-client content handoff, not automatic playback.
- [Android content linking](https://developer.spotify.com/personal/documentation/android/tutorials/content-linking): Platform-specific client handoff.
- [Playlist object](https://developer.spotify.com/personal/documentation/web-api/reference/get-playlist): uri and external_urls.spotify; show and episode objects expose the same fields.

## Figma

- Build the native URI with file as its authority: figma://file/{file-key}. Do not blindly replace the web scheme, use www.figma.com as the native host, use an unverified native /design route, or use triple slashes.
- Use the actual HTTPS /design/{same-key}/{name} or legacy /file/{same-key}/{name} link on figma.com or www.figma.com. Preserve its query and fragment. Copy a node-id without changing its spelling: modern hyphens and internal colons are not interchangeable guesses. Omit the native node-id query if none exists.
- Only individual files are supported, not Community, plugin, login, or action links. Native evidence is a maintained desktop integration, not a formal vendor URI contract. The recipient needs the macOS/Windows desktop app and file access; no mobile or Linux guarantee is made.

- [Maintained Figma desktop integration](https://github.com/raycast/extensions/blob/e6febffbdfa0ebee0f627552c47d531bc49fddfb/extensions/figma-files/src/components/OpenPageAction.tsx): Pinned source pairs figma://file/{key} with the HTTPS file link.
- [Guide to files and folders](https://help.figma.com/hc/en-us/articles/1500005554982-Guide-to-files-and-folders): Official file context and sharing.
- [Troubleshoot opening desktop links](https://help.figma.com/hc/en-us/articles/22850791655831-Troubleshoot-opening-links-in-the-Desktop-app): Desktop/browser restrictions.
- [Figma desktop app](https://help.figma.com/hc/en-us/articles/5601429983767-Guide-to-the-Figma-desktop-app): Supported desktop platforms, not a native URI specification.

## Miro

- For an actual https://miro.com/app/board/{id}/ link, change only https: to miroapp:. Preserve the existing encoded board ID, path, query, and fragment. miro: and invented /open routes are not verified aliases.
- The native format is documented in Miro vendor-community support and corroborated desktop integrations, not a universal platform contract. It targets the macOS/Windows desktop app and registered users, with no native Linux/mobile or exact board-focus promise.
- The same-item HTTPS fallback is the original board link. Opening it still requires the appropriate Miro account and board permissions.

- [Miro community desktop board link](https://community.miro.com/ask-the-community-45/how-to-open-miro-board-from-url-in-windows-app-612): Vendor-community evidence for miroapp scheme replacement.
- [Miro community board URL integration](https://community.miro.com/ask-the-community-45/opening-a-board-url-in-the-desktop-app-by-passing-it-as-a-parameter-14254): Corroborating community evidence, not an official URI contract.
- [Miro desktop app](https://help.miro.com/hc/en-us/articles/360017572854-Desktop-app): Official desktop platform and account limitations.

## Word

- Use ms-word:ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.
- Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.
- For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.
- The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.
- Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.

- [Microsoft Office URI schemes](https://learn.microsoft.com/en-us/office/client-developer/office-uri-schemes): Official opaque command URI grammar and view-only ofv command.
- [Open Office files from SharePoint Embedded](https://learn.microsoft.com/en-us/sharepoint/dev/embedded/build/open-office-files): Distinguishes item webUrl from canonical/webDavUrl.
- [Integrate with Office on iOS](https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-ios-applications): Platform-specific integration, not universal file compatibility.
- [Integrate with Office on Android](https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-android-applications): Platform-specific installed-app requirements.

## Excel

- Use ms-excel:ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.
- Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.
- For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.
- The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.
- Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.

- [Microsoft Office URI schemes](https://learn.microsoft.com/en-us/office/client-developer/office-uri-schemes): Official opaque command URI grammar and view-only ofv command.
- [Open Office files from SharePoint Embedded](https://learn.microsoft.com/en-us/sharepoint/dev/embedded/build/open-office-files): Distinguishes item webUrl from canonical/webDavUrl.
- [Integrate with Office on iOS](https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-ios-applications): Platform-specific integration, not universal file compatibility.
- [Integrate with Office on Android](https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-android-applications): Platform-specific installed-app requirements.

## PowerPoint

- Use ms-powerpoint:ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.
- Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.
- For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.
- The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.
- Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.

- [Microsoft Office URI schemes](https://learn.microsoft.com/en-us/office/client-developer/office-uri-schemes): Official opaque command URI grammar and view-only ofv command.
- [Open Office files from SharePoint Embedded](https://learn.microsoft.com/en-us/sharepoint/dev/embedded/build/open-office-files): Distinguishes item webUrl from canonical/webDavUrl.
- [Integrate with Office on iOS](https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-ios-applications): Platform-specific integration, not universal file compatibility.
- [Integrate with Office on Android](https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-android-applications): Platform-specific installed-app requirements.

## Microsoft Teams

- Start with an actual Teams Copy Link, not an address-bar URL. For documented channel, message, or existing-chat navigation routes under teams.microsoft.com/l/, change only https: to msteams:. Do not use msteams:https://... or teams.live.com.
- A channel route is /l/channel/{encoded-channel-id}/{encoded-name}?groupId={GUID}&tenantId={GUID}. Existing message routes are /l/message/{encoded-channel-or-chat-id}/{message-id}; existing chats use /l/chat/{encoded-chat-id}/conversations. Preserve copied navigation parameters; never invent tenant or group IDs. Private/shared channels may include ngc=true and allowXTenantAccess=true (boolean true/false only). Chat-message links may include context={"contextType":"chat"}; encode that JSON query value first and retain no extra context actions.
- Encode inner channel/name segments first. For example, 19:EXAMPLE_CHANNEL@thread.tacv2 becomes 19%3AEXAMPLE_CHANNEL%40thread.tacv2, then its percent signs become %25 in the outer app-url. Keep the original HTTPS query and escapes for the same destination.
- Calls, scheduling, installs, new-chat /l/chat/0/0 routes, and prepopulated actions such as users or message are excluded. This is documented desktop handoff and needs the right account/tenant and access. HTTPS may show an app-choice page; it is not guaranteed browser-only.

- [Teams deep links](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/deep-links): Deep link construction, desktop msteams handoff, and account limitations.
- [Deep link to Teams navigation](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/deep-link-teams): Copy Link versus address-bar URL, channel/message/chat navigation.

## VS Code

- Use vscode://file/{absolute-file-path}, or the documented vscode-insiders: alternative. Line and column are positive integers and may be omitted when unknown. Encode spaces in path components, while preserving drive, slash, and line/column colons before encoding the complete outer app-url.
- Examples include vscode://file/c:/Example/project/README.md:12:1 and vscode://file/Example/project/README.md:12:1 for an absolute POSIX path. These fictional files must be replaced with authorized paths that exist on the recipient’s device.
- There is no universal HTTPS fallback for a local file. Omit web-url unless separately supplied and verified to identify the same resource and version. Never invent a GitHub repository, ref, or path. https://vscode.dev/redirect?url= is a desktop launcher, not a browser resource.
- Only the file authority is supported. Extension commands, clone, settings, remote, and agent handlers are excluded, as are query and fragment actions. Opening a file/workspace can activate tools; preserve VS Code Workspace Trust and do not bypass its prompts.

- [Opening VS Code with URLs](https://code.visualstudio.com/docs/configure/command-line): Documented file URL, positions, and vscode-insiders scheme.
- [Workspace Trust](https://code.visualstudio.com/docs/editing/workspaces/workspace-trust): Opening files/workspaces can activate tooling. Trust is not granted by a link.

## Zoom

- The desktop zoommtg://zoom.us/join?action=join&confno={digits} shape is legacy and best-effort. Zoom staff explicitly describe direct client URI integration as unsupported; do not present it as a stable supported integration or a successful join.
- Use the original actual HTTPS /j/{same-meeting-id} invitation as web-url, retaining its actual Zoom host and query. HTTPS may show an app-choice page; browser join depends on host policy.
- Default to no native pwd and let the app prompt. Only retain native pwd from an already-working authorized native URI. Never translate an opaque HTTPS invite pwd token into plaintext or the reverse: percent encoding is not Zoom’s encoded-password format. Do not put secrets in shared links or hints.
- The example shows a reported Windows/iOS split for joining the same meeting. Use app-url-windows and app-url-ios only for links verified with those clients; omit the general app-url unless you have a known general link. Do not copy these schemes to other OS fields or infer one native link from the other.
- Exclude start/host/ZAK, webinar, registrant, and other action routes. The installed client, browser policy, meeting access, and account requirements still apply.

- [Zoom client support](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060732): Current support search snippet references zoommtg; full article availability varies.
- [Zoom client URL scheme discussion](https://devforum.zoom.us/t/which-zoom-client-url-schemes-parameters-are-required/33484): Vendor-staff legacy join format evidence.
- [Zoom desktop and mobile join URLs](https://devforum.zoom.us/t/document-the-windows-protocol-zoomus-url/88522/2): Developer-forum examples for the two legacy schemes, not a supported integration guarantee.
- [Launch the Zoom client from iOS](https://developers.zoom.us/docs/meeting-sdk/ios/resource/launch-zoom-client-from-your-app/): Zoom documents the zoomus scheme for iOS, not the legacy exact-meeting parameters.
- [Zoom native password discussion](https://devforum.zoom.us/t/password-bug-with-zoommtg/32808): Native password handling is not the opaque HTTPS invite token format.
- [Unsupported direct URI integration](https://devforum.zoom.us/t/is-there-a-documentation-of-the-zoommtg-parameters/67755): Vendor staff explicitly call this unsupported.
- [Zoom scheme support limits](https://devforum.zoom.us/t/zoom-url-scheme-query/50832): Further vendor-staff statement that this integration is unsupported.
- [Encoded meeting invite passwords](https://devforum.zoom.us/t/ability-to-include-password-on-url-using-get-parameter/11818): Opaque invite pwd tokens must not be guessed from a passcode.

## Google Maps

- For native Street View at the same coordinates, Google documents different formats on iOS and Android. Put each into its own OS field; neither is a general app-url. Use the iOS scheme on iPadOS only if verified there.
- Google recommends its universal HTTPS Maps URLs for normal cross-platform use. For Street View without a verified native handoff, use the same panorama URL as a web-only App Hopper link. Google Maps may pick nearby imagery or handle its HTTPS URL in the app.
- This template is limited to Street View coordinates. Android’s documentation describes an app intent; opening it from a browser requires an installed, browser-accessible handler and should be tested on the target device. Do not claim the native apps opened based on the documentation alone.

- [Google Maps URL scheme for iOS](https://developers.google.com/maps/documentation/urls/ios-urlscheme#display-a-street-view-panorama): Official comgooglemaps Street View example at 46.414382,10.013988.
- [Google Maps Intents for Android](https://developer.android.com/guide/components/google-maps-intents?hl=en): Official google.streetview:cbll intent example at the same coordinates; native intent documentation, not browser interoperability.
- [Cross-platform Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started#street-view-action): Official HTTPS panorama URL and recommended universal alternative.

## Apple Maps

- Use only a coordinate pin: maps://?ll={latitude},{longitude}&q={encoded-label}. The native URI has no host and no path. ll is required once; q may be omitted. Latitude must be finite and between -90 and 90; longitude between -180 and 180.
- The corresponding modern HTTPS destination is https://maps.apple.com/place?coordinate={same-latitude},{same-longitude}&name={encoded-label}. Omit name when no label is supplied. Encode each label first, then encode each complete URL in the outer fragment. Do not add directions, reports, tracking, or other actions.
- Apple officially documents the modern HTTPS format for iOS 18.4+, macOS 15.4+, and watchOS 11.4+, not this native contract. The maps:// handler is evidenced by Apple client source and maintained integration source. An installed Apple handler is needed; no native Android/Windows promise is made. The HTTPS URL may also hand off to Maps.

- [Apple unified Maps URLs](https://developer.apple.com/documentation/mapkit/unified-map-urls.md): Official modern HTTPS place syntax and OS minimums, not a maps:// native specification.
- [Deployed Apple Maps client](https://maps.apple.com/static/shell.js?appVersion=1.8.293): Vendor client defines MapsApp maps:// separately from HTTPS.
- [Maintained map-link integration](https://github.com/tschoffelen/react-native-map-link/blob/c0e2aef5ef82736aae7f25a1eb317206c3b44ab3/src/utils.ts#L339-L357): Pinned source corroborates native coordinate links. Handler registration alone is not a launch test.
