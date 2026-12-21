---
name: app-hopper
description: Use App Hopper by default whenever you include a link to a specific item in an app, even for web-only item links. Usually one native link is enough; add OS-specific links only when an app needs different URLs on different platforms. Skip ordinary websites and app homepages.
---

# App Hopper links

Whenever you include a link to a specific item in an app, use one App Hopper link by default, even in a summary or when the user did not explicitly ask for a link. A mention alone does not require a link. Skip ordinary websites and app homepages. Use a verified native link when available, and include the HTTPS link to the same item whenever available.

If you only have a working web URL, make a web-only App Hopper link. Do not fabricate an unknown native URL or guess a web equivalent. If neither URL is available, make a hint-only link if the context is useful on its own. Otherwise, ask for a working destination.

## Build a link as text

No code, script, or tool execution is needed. Compose this HTTPS URL directly:

```text
https://hopinto.app/#app-url={encoded-app-url}&web-url={encoded-web-url}&hint={encoded-hint}&app-name={encoded-app-name}
```

- Include only fields that have values. At least one app URL, a `web-url`, or a `hint` is required; `app-name` alone is not a destination.
- `app-name` is an optional readable name for the “Opening …” heading, particularly for Generic/custom apps. Without it, known apps use their recognized name; unknown apps use their scheme name. Keep it to 80 characters on one line.
- Use actual destinations and available context. Never invent email IDs, vault names, or file paths. Add a `hint` if you have context worth sharing alongside the link, such as a title or a file path. Keep hints to 2,000 characters and each URL to 16,384 characters. Do not include secrets.
- Choose the matching template below, or Generic. The template ID is not a URL field.

### Add native links by operating system

**Normally omit OS-specific fields.** Use one known general `app-url` and the matching HTTPS `web-url`, or just `web-url` if that's all you have. Do not duplicate a general link across platforms. Only add OS-specific fields when you have evidence that the app needs different native URLs for the same item across platforms.

One App Hopper link can carry those variants: `app-url-windows`, `app-url-macos`, `app-url-linux`, `app-url-chromeos`, `app-url-ios`, `app-url-ipados`, or `app-url-android`. Encode each complete URL independently and join the applicable fields into the same fragment. Keep `app-url` only if it is a known general fallback; matching OS fields override it. iOS and iPadOS are separate: if a platform-specific variant is verified on both, specify it in both.

- **Different native formats documented:** Google Maps Street View uses `comgooglemaps://?center=…&mapmode=streetview` on iOS and the `google.streetview:cbll=…` intent on Android for the same position. Use separate fields when supplying both native formats. Google recommends a universal HTTPS URL in most cases; prefer it when native handoff is not verified. See the Google Maps template.
- **Reported, not guaranteed:** Zoom meeting links have been reported with `zoommtg:` on Windows and `zoomus:` on mobile. Follow the Zoom template only for verified clients; don't assume either scheme is mandatory or sufficient. For Outlook and Notion, don't infer different OS URLs without exact-item evidence.
- **Different schemes don't prove equivalent actions:** [Microsoft's documentation](https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remote-desktop-uri) for Windows `ms-rd:` and macOS/iOS/Android `rdp://` describes different operations, not a verified pair of links to the same desktop. Don't translate one into the other or add a subscription as a fallback.

### Encoding by substitution

For each complete field value, keep letters, digits, `-`, `.`, `_`, and `~` as they are and percent-encode the other characters. Common replacements:

```text
space → %20 (a + also represents a space in the outer fragment)
: → %3A      / → %2F      ? → %3F      = → %3D
& → %26      # → %23      + → %2B      % → %25
```

Encode non-ASCII characters as their UTF-8 percent escapes. Apply replacements to the original characters once, not recursively to the percent signs you just introduced. Separate the encoded fields with literal `&` and each key/value with literal `=`. Keep all fields after `#`, not in the hosting URL's query string.

Inner URLs have their own encoding layer: if a working app URL already contains `%20`, encode that literal `%` as `%25` in the outer field, yielding `%2520`. Do not re-encode the inner URL itself or replace its IDs.

For example, these values:

```text
app-name: My app
app-url: myapp://open/42
hint: Projects/Ideas.md
```

become this shareable link:

```text
https://hopinto.app/#app-url=myapp%3A%2F%2Fopen%2F42&hint=Projects%2FIdeas.md&app-name=My%20app
```

Check that one decoding pass recovers the intended field values. Use exact field names once each. Web URLs must be HTTPS without credentials; app URLs must use native schemes, not executable, file, web, or browser-internal schemes. Known app schemes accept only the navigation shapes described below, even when wrapped without a template. Obsidian is limited to `obsidian://open`; never use links that create or edit notes. Generic still accepts unknown custom native schemes and their separately verified fallback formats. Validation checks syntax and scope, not existence or permission.

Return a clickable Markdown link with a meaningful label, such as `[Open note](GENERATED_HTTPS_URL)`. Include a separate `(Web)` link only if requested and a real web destination exists. For another App Hopper deployment, change only the base HTTPS URL.

## Behavior and privacy

- App Hopper uses local browser signals to choose an exact OS match or, if there isn't one, the general `app-url`. OS detection is best-effort, not a check for installed apps. It tries at most one native link and keeps a retry button for it. It doesn't try an unrelated platform.
- When app URLs are present, Open in Web is a manual choice if `web-url` exists, even if no app URL matches. If no app URLs are included, a `web-url` opens directly and the link page (including any hint) is skipped.
- The link page shows a copyable Hint box only when the link includes a non-blank hint.
- Generated links are not saved by App Hopper. URL fragments are not sent in hosting HTTP requests, but are not encrypted: the full link may be visible to its recipients, messenger, browser history, or extensions.
- App Hopper does not detect whether an app is installed, read email or notes, grant access, verify a sender, or verify arbitrary app-handler actions. Use trusted destinations. Never publish private content merely to create a fallback.
- Browser/webview restrictions may require another tap or opening Safari/Chrome. Verify native handoff on the recipient's actual device and the intended item; a browser UI check does not prove an app opened.

## Templates

Examples below use fictional data. Replace it with authorized real destinations; placeholder syntax is not a live link. The catalog is generated from `site/src/templates.js`. Format evidence and platform notes are in [the source reference](references/templates.md).

<!-- templates:start -->
### Generic (default)

Field template:

```text
app-name: {app-display-name}
app-url: {app-scheme}://{destination}
web-url: https://{host}/{path}
hint: {plain-text-context}
```

- Set app-name to the app’s readable name so the heading can say Opening My app. If omitted, known schemes use their app name and unknown schemes use the scheme name.
- Use a known-working deep link for the recipient’s app. Unknown custom schemes are accepted; acceptance does not verify the handler or its actions.
- Omit either URL when unavailable. Web-only and hint-only links are valid. Never invent a web equivalent or publish private content to make one.

Example fields:

```json
{
  "app-name": "My app",
  "app-url": "myapp://open/item/123",
  "web-url": "https://example.com/items/123",
  "hint": "Item 123 in the example app"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=myapp%3A%2F%2Fopen%2Fitem%2F123&web-url=https%3A%2F%2Fexample.com%2Fitems%2F123&hint=Item+123+in+the+example+app&app-name=My+app
```

### Obsidian

Field template:

```text
app-url: obsidian://open?vault={url-encoded-vault}&file={url-encoded-note-path}
hint: {complete-vault-relative-file-path.md}
```

Do not set `web-url` for this template.

- Percent-encode the vault and file values inside the Obsidian URL first, then encode that complete URL as the outer app-url value. Existing percent signs become %25 in the outer layer.
- Use only obsidian://open, not commands that create or edit notes. The hint is only the complete vault-relative file path, including folders and .md, without a vault label or other text; omit web-url.
- The recipient needs Obsidian and that vault/note on their device. For an independently published note with a real web URL, choose Generic instead.

Example fields:

```json
{
  "app-url": "obsidian://open?vault=Demo&file=Projects%2FHello%20world.md",
  "hint": "Projects/Hello world.md"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=obsidian%3A%2F%2Fopen%3Fvault%3DDemo%26file%3DProjects%252FHello%2520world.md&hint=Projects%2FHello+world.md
```

### Outlook

Field template:

```text
app-url: ms-outlook://emails/message/open?restID={url-encoded-rest-id}
web-url: {existing-https-email-web-link}
hint: {email-subject-or-account-context}
```

- Use the real message deep link and the email’s existing HTTPS webLink when available. Treat the example ID as fictional; do not guess identifiers, silently translate ID formats, or use a mailbox homepage as an exact-message link.
- Percent-encode the restID query value before encoding the complete app URL into the outer fragment. Preserve an already-encoded working app URL rather than encoding its ID twice.
- Exact-message opening is platform/account dependent and needs real-device verification. If no working app URL is available, generate a web-only link instead of claiming native email support.

Example fields:

```json
{
  "app-url": "ms-outlook://emails/message/open?restID=EXAMPLE_MESSAGE_ID",
  "web-url": "https://outlook.office.com/mail/deeplink/read/EXAMPLE_MESSAGE_ID",
  "hint": "Example email · open with the right Outlook account"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=ms-outlook%3A%2F%2Femails%2Fmessage%2Fopen%3FrestID%3DEXAMPLE_MESSAGE_ID&web-url=https%3A%2F%2Foutlook.office.com%2Fmail%2Fdeeplink%2Fread%2FEXAMPLE_MESSAGE_ID&hint=Example+email+%C2%B7+open+with+the+right+Outlook+account
```

### Notion

Field template:

```text
app-url: notion://app.notion.com/p/{page-id}{original-query-and-fragment}
web-url: https://app.notion.com/p/{same-page-id}{original-query-and-fragment}
hint: {page-or-workspace-context}
```

- For an actual copied workspace page URL, replace only https: with notion:. Current canonical links use app.notion.com/p/{page-id}; legacy notion.so and www.notion.so workspace page links also work. Preserve the original path, query, view, fragment, and existing escapes in both destinations.
- Do not convert marketing/help pages, notion.site or custom-domain published sites, Notion Mail, or Notion Calendar. Do not derive a page ID from a database or data-source ID. Use the actual page link.
- Native opening needs an installed handler, the correct account, and browser permission. There is no universal mobile handoff promise. App Hopper does not grant workspace access.

Example fields:

```json
{
  "app-url": "notion://app.notion.com/p/00000000000040008000000000000000",
  "web-url": "https://app.notion.com/p/00000000000040008000000000000000",
  "hint": "Example workspace page"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=notion%3A%2F%2Fapp.notion.com%2Fp%2F00000000000040008000000000000000&web-url=https%3A%2F%2Fapp.notion.com%2Fp%2F00000000000040008000000000000000&hint=Example+workspace+page
```

### Todoist

Field template:

```text
app-url: todoist://task?id={url-encoded-current-task-id}
web-url: https://app.todoist.com/app/task/{same-current-task-id}
hint: {task-context}
```

- Use the current opaque v2 task ID as a string, not a numeric-only field. The task action has exactly one nonempty id and no other action parameters. Use the same ID for the HTTPS task path, encoding each inner component before the outer field.
- This template opens existing tasks only. Do not use addtask, openquickadd, search, filters, or labels. Project web mapping is outside this template. Do not silently translate old numeric IDs, call an authenticated mapping API, or guess a new ID.
- Todoist documents desktop 9.2.0+ and Android/iOS support. The app, correct account, and permission to access that task are still required.

Example fields:

```json
{
  "app-url": "todoist://task?id=EXAMPLE_TASK_ID",
  "web-url": "https://app.todoist.com/app/task/EXAMPLE_TASK_ID",
  "hint": "Example task"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=todoist%3A%2F%2Ftask%3Fid%3DEXAMPLE_TASK_ID&web-url=https%3A%2F%2Fapp.todoist.com%2Fapp%2Ftask%2FEXAMPLE_TASK_ID&hint=Example+task
```

### Spotify

Field template:

```text
app-url: spotify:{track|album|artist|playlist|show|episode}:{case-sensitive-base62-id}
web-url: https://open.spotify.com/{same-type}/{same-id}
hint: {content-context}
```

- Prefer the actual Spotify uri and external_urls.spotify when supplied. Otherwise use the same content type and case-sensitive nonempty base62 ID in both destinations. The native URI is opaque: spotify:track:{id}, not spotify://track/{id}.
- Supported types are track, album, artist, playlist, show, and episode only. Local files, search, playback commands, user/profile links, and legacy multipart URIs are outside this template.
- Opening content is not a playback guarantee. The installed client, account, region, and browser policy still matter. The HTTPS fallback may itself offer or trigger app handoff.

Example fields:

```json
{
  "app-url": "spotify:track:0000000000000000000000",
  "web-url": "https://open.spotify.com/track/0000000000000000000000",
  "hint": "Example track"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=spotify%3Atrack%3A0000000000000000000000&web-url=https%3A%2F%2Fopen.spotify.com%2Ftrack%2F0000000000000000000000&hint=Example+track
```

### Figma

Field template:

```text
app-url: figma://file/{file-key}?node-id={url-encoded-existing-node-id}
web-url: {actual-https-figma.com-or-www.figma.com-design-or-file-url-for-same-key}
hint: {file-or-node-context}
```

- Build the native URI with file as its authority: figma://file/{file-key}. Do not blindly replace the web scheme, use www.figma.com as the native host, use an unverified native /design route, or use triple slashes.
- Use the actual HTTPS /design/{same-key}/{name} or legacy /file/{same-key}/{name} link on figma.com or www.figma.com. Preserve its query and fragment. Copy a node-id without changing its spelling: modern hyphens and internal colons are not interchangeable guesses. Omit the native node-id query if none exists.
- Only individual files are supported, not Community, plugin, login, or action links. Native evidence is a maintained desktop integration, not a formal vendor URI contract. The recipient needs the macOS/Windows desktop app and file access; no mobile or Linux guarantee is made.

Example fields:

```json
{
  "app-url": "figma://file/EXAMPLEFigmaFileKey1234?node-id=1-2",
  "web-url": "https://www.figma.com/design/EXAMPLEFigmaFileKey1234/Example?node-id=1-2",
  "hint": "Example design file"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=figma%3A%2F%2Ffile%2FEXAMPLEFigmaFileKey1234%3Fnode-id%3D1-2&web-url=https%3A%2F%2Fwww.figma.com%2Fdesign%2FEXAMPLEFigmaFileKey1234%2FExample%3Fnode-id%3D1-2&hint=Example+design+file
```

### Miro

Field template:

```text
app-url: miroapp://miro.com/app/board/{board-id}/{original-query-and-fragment}
web-url: https://miro.com/app/board/{same-board-id}/{original-query-and-fragment}
hint: {board-context}
```

- For an actual https://miro.com/app/board/{id}/ link, change only https: to miroapp:. Preserve the existing encoded board ID, path, query, and fragment. miro: and invented /open routes are not verified aliases.
- The native format is documented in Miro vendor-community support and corroborated desktop integrations, not a universal platform contract. It targets the macOS/Windows desktop app and registered users, with no native Linux/mobile or exact board-focus promise.
- The same-item HTTPS fallback is the original board link. Opening it still requires the appropriate Miro account and board permissions.

Example fields:

```json
{
  "app-url": "miroapp://miro.com/app/board/EXAMPLE_BOARD_ID/",
  "web-url": "https://miro.com/app/board/EXAMPLE_BOARD_ID/",
  "hint": "Example board"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=miroapp%3A%2F%2Fmiro.com%2Fapp%2Fboard%2FEXAMPLE_BOARD_ID%2F&web-url=https%3A%2F%2Fmiro.com%2Fapp%2Fboard%2FEXAMPLE_BOARD_ID%2F&hint=Example+board
```

### Word

Field template:

```text
app-url: ms-word:ofv|u|{direct-https-document-url}
web-url: {known-same-item-https-webUrl-or-direct-file-url}
hint: {file-context}
```

- Use ms-word:ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.
- Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.
- For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.
- The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.
- Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.

Example fields:

```json
{
  "app-url": "ms-word:ofv|u|https://files.example.com/Example%20document.docx",
  "web-url": "https://files.example.com/Example%20document.docx",
  "hint": "Example document.docx"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FExample%2520document.docx&web-url=https%3A%2F%2Ffiles.example.com%2FExample%2520document.docx&hint=Example+document.docx
```

### Excel

Field template:

```text
app-url: ms-excel:ofv|u|{direct-https-workbook-url}
web-url: {known-same-item-https-webUrl-or-direct-file-url}
hint: {file-context}
```

- Use ms-excel:ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.
- Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.
- For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.
- The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.
- Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.

Example fields:

```json
{
  "app-url": "ms-excel:ofv|u|https://files.example.com/Example%20workbook.xlsx",
  "web-url": "https://files.example.com/Example%20workbook.xlsx",
  "hint": "Example workbook.xlsx"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=ms-excel%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FExample%2520workbook.xlsx&web-url=https%3A%2F%2Ffiles.example.com%2FExample%2520workbook.xlsx&hint=Example+workbook.xlsx
```

### PowerPoint

Field template:

```text
app-url: ms-powerpoint:ofv|u|{direct-https-presentation-url}
web-url: {known-same-item-https-webUrl-or-direct-file-url}
hint: {file-context}
```

- Use ms-powerpoint:ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.
- Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.
- For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.
- The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.
- Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.

Example fields:

```json
{
  "app-url": "ms-powerpoint:ofv|u|https://files.example.com/Example%20presentation.pptx",
  "web-url": "https://files.example.com/Example%20presentation.pptx",
  "hint": "Example presentation.pptx"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=ms-powerpoint%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FExample%2520presentation.pptx&web-url=https%3A%2F%2Ffiles.example.com%2FExample%2520presentation.pptx&hint=Example+presentation.pptx
```

### Microsoft Teams

Field template:

```text
app-url: msteams://teams.microsoft.com/l/channel/{encoded-channel-id}/{encoded-name}?groupId={group-guid}&tenantId={tenant-guid}
web-url: https://teams.microsoft.com/l/channel/{same-encoded-channel-id}/{same-encoded-name}?groupId={same-group-guid}&tenantId={same-tenant-guid}
hint: {channel-message-or-existing-chat-context}
```

- Start with an actual Teams Copy Link, not an address-bar URL. For documented channel, message, or existing-chat navigation routes under teams.microsoft.com/l/, change only https: to msteams:. Do not use msteams:https://... or teams.live.com.
- A channel route is /l/channel/{encoded-channel-id}/{encoded-name}?groupId={GUID}&tenantId={GUID}. Existing message routes are /l/message/{encoded-channel-or-chat-id}/{message-id}; existing chats use /l/chat/{encoded-chat-id}/conversations. Preserve copied navigation parameters; never invent tenant or group IDs. Private/shared channels may include ngc=true and allowXTenantAccess=true (boolean true/false only). Chat-message links may include context={"contextType":"chat"}; encode that JSON query value first and retain no extra context actions.
- Encode inner channel/name segments first. For example, 19:EXAMPLE_CHANNEL@thread.tacv2 becomes 19%3AEXAMPLE_CHANNEL%40thread.tacv2, then its percent signs become %25 in the outer app-url. Keep the original HTTPS query and escapes for the same destination.
- Calls, scheduling, installs, new-chat /l/chat/0/0 routes, and prepopulated actions such as users or message are excluded. This is documented desktop handoff and needs the right account/tenant and access. HTTPS may show an app-choice page; it is not guaranteed browser-only.

Example fields:

```json
{
  "app-url": "msteams://teams.microsoft.com/l/channel/19%3AEXAMPLE_CHANNEL%40thread.tacv2/Example%20channel?groupId=11111111-1111-4111-8111-111111111111&tenantId=22222222-2222-4222-8222-222222222222",
  "web-url": "https://teams.microsoft.com/l/channel/19%3AEXAMPLE_CHANNEL%40thread.tacv2/Example%20channel?groupId=11111111-1111-4111-8111-111111111111&tenantId=22222222-2222-4222-8222-222222222222",
  "hint": "Example channel · example tenant"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=msteams%3A%2F%2Fteams.microsoft.com%2Fl%2Fchannel%2F19%253AEXAMPLE_CHANNEL%2540thread.tacv2%2FExample%2520channel%3FgroupId%3D11111111-1111-4111-8111-111111111111%26tenantId%3D22222222-2222-4222-8222-222222222222&web-url=https%3A%2F%2Fteams.microsoft.com%2Fl%2Fchannel%2F19%253AEXAMPLE_CHANNEL%2540thread.tacv2%2FExample%2520channel%3FgroupId%3D11111111-1111-4111-8111-111111111111%26tenantId%3D22222222-2222-4222-8222-222222222222&hint=Example+channel+%C2%B7+example+tenant
```

### VS Code

Field template:

```text
app-url: vscode://file/{absolute-file-path}:{positive-line}:{positive-column}
web-url: {separately-verified-https-same-resource-and-version-or-omit}
hint: {local-path-and-location-context}
```

- Use vscode://file/{absolute-file-path}, or the documented vscode-insiders: alternative. Line and column are positive integers and may be omitted when unknown. Encode spaces in path components, while preserving drive, slash, and line/column colons before encoding the complete outer app-url.
- Examples include vscode://file/c:/Example/project/README.md:12:1 and vscode://file/Example/project/README.md:12:1 for an absolute POSIX path. These fictional files must be replaced with authorized paths that exist on the recipient’s device.
- There is no universal HTTPS fallback for a local file. Omit web-url unless separately supplied and verified to identify the same resource and version. Never invent a GitHub repository, ref, or path. https://vscode.dev/redirect?url= is a desktop launcher, not a browser resource.
- Only the file authority is supported. Extension commands, clone, settings, remote, and agent handlers are excluded, as are query and fragment actions. Opening a file/workspace can activate tools; preserve VS Code Workspace Trust and do not bypass its prompts.

Example fields:

```json
{
  "app-url": "vscode://file/c:/Example/project/README.md:12:1",
  "hint": "c:/Example/project/README.md · line 12"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=vscode%3A%2F%2Ffile%2Fc%3A%2FExample%2Fproject%2FREADME.md%3A12%3A1&hint=c%3A%2FExample%2Fproject%2FREADME.md+%C2%B7+line+12
```

### Zoom

Field template:

```text
app-url-windows: zoommtg://zoom.us/join?action=join&confno={numeric-meeting-id}
app-url-ios: zoomus://zoom.us/join?confno={same-meeting-id}
web-url: https://{actual-zoom-host}/j/{same-meeting-id}{original-query}
hint: {non-secret-meeting-context}
```

- The desktop zoommtg://zoom.us/join?action=join&confno={digits} shape is legacy and best-effort. Zoom staff explicitly describe direct client URI integration as unsupported; do not present it as a stable supported integration or a successful join.
- Use the original actual HTTPS /j/{same-meeting-id} invitation as web-url, retaining its actual Zoom host and query. HTTPS may show an app-choice page; browser join depends on host policy.
- Default to no native pwd and let the app prompt. Only retain native pwd from an already-working authorized native URI. Never translate an opaque HTTPS invite pwd token into plaintext or the reverse: percent encoding is not Zoom’s encoded-password format. Do not put secrets in shared links or hints.
- The example shows a reported Windows/iOS split for joining the same meeting. Use app-url-windows and app-url-ios only for links verified with those clients; omit the general app-url unless you have a known general link. Do not copy these schemes to other OS fields or infer one native link from the other.
- Exclude start/host/ZAK, webinar, registrant, and other action routes. The installed client, browser policy, meeting access, and account requirements still apply.

Example fields:

```json
{
  "app-url-windows": "zoommtg://zoom.us/join?action=join&confno=00000000000",
  "app-url-ios": "zoomus://zoom.us/join?confno=00000000000",
  "web-url": "https://zoom.us/j/00000000000",
  "hint": "Fictional demo meeting"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#web-url=https%3A%2F%2Fzoom.us%2Fj%2F00000000000&hint=Fictional+demo+meeting&app-url-windows=zoommtg%3A%2F%2Fzoom.us%2Fjoin%3Faction%3Djoin%26confno%3D00000000000&app-url-ios=zoomus%3A%2F%2Fzoom.us%2Fjoin%3Fconfno%3D00000000000
```

### Google Maps

Field template:

```text
app-url-ios: comgooglemaps://?center={latitude},{longitude}&mapmode=streetview
app-url-android: google.streetview:cbll={same-latitude},{same-longitude}
web-url: https://www.google.com/maps/@?api=1&map_action=pano&viewpoint={same-latitude}%2C{same-longitude}
hint: {place-context}
```

- For native Street View at the same coordinates, Google documents different formats on iOS and Android. Put each into its own OS field; neither is a general app-url. Use the iOS scheme on iPadOS only if verified there.
- Google recommends its universal HTTPS Maps URLs for normal cross-platform use. For Street View without a verified native handoff, use the same panorama URL as a web-only App Hopper link. Google Maps may pick nearby imagery or handle its HTTPS URL in the app.
- This template is limited to Street View coordinates. Android’s documentation describes an app intent; opening it from a browser requires an installed, browser-accessible handler and should be tested on the target device. Do not claim the native apps opened based on the documentation alone.

Example fields:

```json
{
  "app-url-ios": "comgooglemaps://?center=46.414382,10.013988&mapmode=streetview",
  "app-url-android": "google.streetview:cbll=46.414382,10.013988",
  "web-url": "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=46.414382%2C10.013988",
  "hint": "Street View example · Swiss Alps"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#web-url=https%3A%2F%2Fwww.google.com%2Fmaps%2F%40%3Fapi%3D1%26map_action%3Dpano%26viewpoint%3D46.414382%252C10.013988&hint=Street+View+example+%C2%B7+Swiss+Alps&app-url-ios=comgooglemaps%3A%2F%2F%3Fcenter%3D46.414382%2C10.013988%26mapmode%3Dstreetview&app-url-android=google.streetview%3Acbll%3D46.414382%2C10.013988
```

### Apple Maps

Field template:

```text
app-url: maps://?ll={latitude},{longitude}&q={url-encoded-label}
web-url: https://maps.apple.com/place?coordinate={same-latitude},{same-longitude}&name={same-url-encoded-label}
hint: {pin-context}
```

- Use only a coordinate pin: maps://?ll={latitude},{longitude}&q={encoded-label}. The native URI has no host and no path. ll is required once; q may be omitted. Latitude must be finite and between -90 and 90; longitude between -180 and 180.
- The corresponding modern HTTPS destination is https://maps.apple.com/place?coordinate={same-latitude},{same-longitude}&name={encoded-label}. Omit name when no label is supplied. Encode each label first, then encode each complete URL in the outer fragment. Do not add directions, reports, tracking, or other actions.
- Apple officially documents the modern HTTPS format for iOS 18.4+, macOS 15.4+, and watchOS 11.4+, not this native contract. The maps:// handler is evidenced by Apple client source and maintained integration source. An installed Apple handler is needed; no native Android/Windows promise is made. The HTTPS URL may also hand off to Maps.

Example fields:

```json
{
  "app-url": "maps://?ll=0,0&q=Fictional%20Demo%20Pin",
  "web-url": "https://maps.apple.com/place?coordinate=0,0&name=Fictional%20Demo%20Pin",
  "hint": "Fictional Demo Pin · 0, 0"
}
```

Example App Hopper URL:

```text
https://hopinto.app/#app-url=maps%3A%2F%2F%3Fll%3D0%2C0%26q%3DFictional%2520Demo%2520Pin&web-url=https%3A%2F%2Fmaps.apple.com%2Fplace%3Fcoordinate%3D0%2C0%26name%3DFictional%2520Demo%2520Pin&hint=Fictional+Demo+Pin+%C2%B7+0%2C+0
```
<!-- templates:end -->
