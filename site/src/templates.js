import { validateLink } from './links.js';

function appTemplate({ app, web, hint, ...template }) {
  return {
    ...template,
    fields: {
      'app-name': { enabled: true, defaultValue: template.name, placeholder: template.name, help: 'Name shown when opening the app.' },
      'app-url': { enabled: true, ...app },
      'web-url': { enabled: true, ...web },
      hint: { enabled: true, ...hint },
    },
  };
}

function officeTemplate(id, name, scheme, kind, extension) {
  const file = `https://files.example.com/Example%20${kind}.${extension}`;
  return appTemplate({
    id, name, schemes: [scheme],
    description: `Open a ${name} ${kind} for viewing from a direct HTTPS file URL.`,
    app: { placeholder: `${scheme}ofv|u|${file}`, help: `View-only Office URI containing the direct ${kind} URL.`, warning: 'Needs a canonical/direct file URL, not a share or viewer redirect, plus the installed app, account, and storage access. View mode is not a sandbox.' },
    web: { placeholder: file, help: 'Known same-item webUrl, or the direct HTTPS file URL.', warning: 'A direct file fallback may download instead of opening an editor. Use an existing Office Online webUrl when known; never invent one.' },
    hint: { placeholder: `Example ${kind}.${extension}`, help: 'File name or storage context.' },
    patterns: { 'app-url': `${scheme}ofv|u|{direct-https-${kind}-url}`, 'web-url': '{known-same-item-https-webUrl-or-direct-file-url}', hint: '{file-context}' },
    guidance: [
      `Use ${scheme}ofv|u|{direct-HTTPS-file-URL}, with no double slash after the scheme. ofv explicitly requests viewing, not editing. The direct canonical file URL is not a viewer page, sharing redirect, or nested launcher.`,
      'Keep the complete embedded HTTPS URL, including its original query, fragment, and existing escapes. Do not parse out only its pathname. Encode the complete Office URI once as outer app-url; this also encodes the pipe separators.',
      'For example, ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en becomes ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den as the outer app-url value. Excel and PowerPoint use the same encoding rule.',
      'The browser fallback should be a separately known same-item webUrl, such as an Office Online view. A direct HTTPS file URL is also possible, but can download rather than open a web editor. Never invent a SharePoint sourcedoc GUID or assume that a viewer URL is a direct file URL. SharePoint webUrl and canonical/webDavUrl serve different purposes.',
      'Editing ofe, creation nft, extra raw or encoded pipe arguments, callbacks (|p|, |c|, |s|), non-HTTPS embedded URLs, and embedded credentials are excluded. ofv is not a sandbox or an access grant. Installed-app support, account, file permissions, storage integration, platform, and browser restrictions still apply.',
    ],
    sources: [
      { title: 'Microsoft Office URI schemes', url: 'https://learn.microsoft.com/en-us/office/client-developer/office-uri-schemes', note: 'Official opaque command URI grammar and view-only ofv command.' },
      { title: 'Open Office files from SharePoint Embedded', url: 'https://learn.microsoft.com/en-us/sharepoint/dev/embedded/build/open-office-files', note: 'Distinguishes item webUrl from canonical/webDavUrl.' },
      { title: 'Integrate with Office on iOS', url: 'https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-ios-applications', note: 'Platform-specific integration, not universal file compatibility.' },
      { title: 'Integrate with Office on Android', url: 'https://learn.microsoft.com/en-us/office/client-developer/integration/integrate-with-office-from-android-applications', note: 'Platform-specific installed-app requirements.' },
    ],
    example: { 'app-url': `${scheme}ofv|u|${file}`, 'web-url': file, hint: `Example ${kind}.${extension}` },
  });
}

export const TEMPLATES = [
  {
    id: 'generic',
    name: 'Generic',
    description: 'Any native app scheme, including custom ones. Add a destination or hint, plus an optional app name.',
    schemes: null,
    fields: {
      'app-name': { enabled: true, placeholder: 'My app', help: 'Name shown when opening the app.' },
      'app-url': { enabled: true, placeholder: 'myapp://open/item/123', help: 'Link that opens the app.' },
      'web-url': { enabled: true, placeholder: 'https://example.com/items/123', help: 'Fallback link for your browser.' },
      hint: { enabled: true, placeholder: 'Path or context', help: 'Context if the link cannot open.' },
    },
    patterns: {
      'app-name': '{app-display-name}',
      'app-url': '{app-scheme}://{destination}',
      'web-url': 'https://{host}/{path}',
      hint: '{plain-text-context}',
    },
    guidance: [
      'Set app-name to the app’s readable name so the heading can say Opening My app. If omitted, known schemes use their app name and unknown schemes use the scheme name.',
      'Use a known-working deep link for the recipient’s app. Unknown custom schemes are accepted; acceptance does not verify the handler or its actions.',
      'Omit either URL when unavailable. Web-only and hint-only links are valid. Never invent a web equivalent or publish private content to make one.',
    ],
    example: { 'app-name': 'My app', 'app-url': 'myapp://open/item/123', 'web-url': 'https://example.com/items/123', hint: 'Item 123 in the example app' },
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    description: 'Open a note in a local vault. Use the hint for its path; this template has no web fallback.',
    schemes: ['obsidian:'],
    fields: {
      'app-name': { enabled: true, defaultValue: 'Obsidian', placeholder: 'Obsidian', help: 'Name shown when opening the app.' },
      'app-url': { enabled: true, placeholder: 'obsidian://open?vault=Demo&file=Projects%2FHello%20world.md', help: 'Include the vault and note path.' },
      'web-url': { enabled: false, placeholder: 'Unavailable for local Obsidian notes', help: 'Fallback link for your browser.', warning: 'Local Obsidian notes have no web view. App Hopper never publishes your notes.' },
      hint: { enabled: true, placeholder: 'Projects/Hello world.md', help: 'Full note path, including .md.' },
    },
    patterns: {
      'app-url': 'obsidian://open?vault={url-encoded-vault}&file={url-encoded-note-path}',
      hint: '{complete-vault-relative-file-path.md}',
    },
    guidance: [
      'Percent-encode the vault and file values inside the Obsidian URL first, then encode that complete URL as the outer app-url value. Existing percent signs become %25 in the outer layer.',
      'Use only obsidian://open, not commands that create or edit notes. The hint is only the complete vault-relative file path, including folders and .md, without a vault label or other text; omit web-url.',
      'The recipient needs Obsidian and that vault/note on their device. For an independently published note with a real web URL, choose Generic instead.',
    ],
    example: { 'app-url': 'obsidian://open?vault=Demo&file=Projects%2FHello%20world.md', hint: 'Projects/Hello world.md' },
  },
  {
    id: 'outlook',
    name: 'Outlook',
    description: 'Open an email in Outlook, with its existing browser link as an optional fallback.',
    schemes: ['ms-outlook:'],
    fields: {
      'app-name': { enabled: true, defaultValue: 'Outlook', placeholder: 'Outlook', help: 'Name shown when opening the app.' },
      'app-url': { enabled: true, placeholder: 'ms-outlook://emails/message/open?restID=EXAMPLE_MESSAGE_ID', help: 'Link to the email in Outlook.', warning: 'Exact email opening depends on the platform and account. Use a working link for the recipient.' },
      'web-url': { enabled: true, placeholder: 'https://outlook.office.com/mail/deeplink/read/EXAMPLE_MESSAGE_ID', help: 'The email’s existing web link.' },
      hint: { enabled: true, placeholder: 'Example email · open with the right Outlook account', help: 'Email subject or account.' },
    },
    patterns: {
      'app-url': 'ms-outlook://emails/message/open?restID={url-encoded-rest-id}',
      'web-url': '{existing-https-email-web-link}',
      hint: '{email-subject-or-account-context}',
    },
    guidance: [
      'Use the real message deep link and the email’s existing HTTPS webLink when available. Treat the example ID as fictional; do not guess identifiers, silently translate ID formats, or use a mailbox homepage as an exact-message link.',
      'Percent-encode the restID query value before encoding the complete app URL into the outer fragment. Preserve an already-encoded working app URL rather than encoding its ID twice.',
      'Exact-message opening is platform/account dependent and needs real-device verification. If no working app URL is available, generate a web-only link instead of claiming native email support.',
    ],
    example: { 'app-url': 'ms-outlook://emails/message/open?restID=EXAMPLE_MESSAGE_ID', 'web-url': 'https://outlook.office.com/mail/deeplink/read/EXAMPLE_MESSAGE_ID', hint: 'Example email · open with the right Outlook account' },
  },
  appTemplate({
    id: 'notion', name: 'Notion', schemes: ['notion:'],
    description: 'Open a copied workspace page in Notion, with the same page on the web.',
    app: { placeholder: 'notion://app.notion.com/p/00000000000040008000000000000000', help: 'Copied workspace page URL with the notion scheme.', warning: 'Needs the installed app and the right account. Published sites, Mail, and Calendar are not supported.' },
    web: { placeholder: 'https://app.notion.com/p/00000000000040008000000000000000', help: 'The same copied workspace page with HTTPS.' },
    hint: { placeholder: 'Example workspace page', help: 'Page title or workspace context.' },
    patterns: { 'app-url': 'notion://app.notion.com/p/{page-id}{original-query-and-fragment}', 'web-url': 'https://app.notion.com/p/{same-page-id}{original-query-and-fragment}', hint: '{page-or-workspace-context}' },
    guidance: [
      'For an actual copied workspace page URL, replace only https: with notion:. Current canonical links use app.notion.com/p/{page-id}; legacy notion.so and www.notion.so workspace page links also work. Preserve the original path, query, view, fragment, and existing escapes in both destinations.',
      'Do not convert marketing/help pages, notion.site or custom-domain published sites, Notion Mail, or Notion Calendar. Do not derive a page ID from a database or data-source ID. Use the actual page link.',
      'Native opening needs an installed handler, the correct account, and browser permission. There is no universal mobile handoff promise. App Hopper does not grant workspace access.',
    ],
    sources: [
      { title: 'Notion developer changelog', url: 'https://developers.notion.com/page/changelog', note: 'June 2026 canonical page URL change to app.notion.com/p.' },
      { title: 'Create links and backlinks', url: 'https://www.notion.com/help/create-links-and-backlinks', note: 'Copy page links and account/access requirements.' },
      { title: 'Deployed Notion client', url: 'https://app.notion.com/_assets/app-8d978fb8a81e3193.js', note: 'Vendor client maps HTTPS and notion protocols by scheme substitution. Source evidence, not a universal native contract.' },
      { title: 'Native Notion page links', url: 'https://thomasjfrank.com/how-to-share-notion-links-that-open-directly-in-the-app/', note: 'Secondary documentation of scheme-only substitution for workspace pages.' },
    ],
    example: { 'app-url': 'notion://app.notion.com/p/00000000000040008000000000000000', 'web-url': 'https://app.notion.com/p/00000000000040008000000000000000', hint: 'Example workspace page' },
  }),
  appTemplate({
    id: 'todoist', name: 'Todoist', schemes: ['todoist:'],
    description: 'Open an existing Todoist task using its current task ID.',
    app: { placeholder: 'todoist://task?id=EXAMPLE_TASK_ID', help: 'Task link using the current opaque task ID.', warning: 'Use the current ID as a string. Native support requires desktop 9.2.0+ or a supported Android/iOS app.' },
    web: { placeholder: 'https://app.todoist.com/app/task/EXAMPLE_TASK_ID', help: 'The same task in Todoist on the web.' },
    hint: { placeholder: 'Example task', help: 'Task title or project context.' },
    patterns: { 'app-url': 'todoist://task?id={url-encoded-current-task-id}', 'web-url': 'https://app.todoist.com/app/task/{same-current-task-id}', hint: '{task-context}' },
    guidance: [
      'Use the current opaque v2 task ID as a string, not a numeric-only field. The task action has exactly one nonempty id and no other action parameters. Use the same ID for the HTTPS task path, encoding each inner component before the outer field.',
      'This template opens existing tasks only. Do not use addtask, openquickadd, search, filters, or labels. Project web mapping is outside this template. Do not silently translate old numeric IDs, call an authenticated mapping API, or guess a new ID.',
      'Todoist documents desktop 9.2.0+ and Android/iOS support. The app, correct account, and permission to access that task are still required.',
    ],
    sources: [
      { title: 'Todoist URL schemes', url: 'https://developer.todoist.com/api/v1/url-schemes.md', note: 'Task action and platform/version support.' },
      { title: 'Migrating from v9', url: 'https://developer.todoist.com/api/v1/migrating-from-v9.md', note: 'Current web task URL and opaque IDs.' },
      { title: 'Todoist IDs', url: 'https://developer.todoist.com/api/v1/ids.md', note: 'Treat IDs as strings, not numbers.' },
    ],
    example: { 'app-url': 'todoist://task?id=EXAMPLE_TASK_ID', 'web-url': 'https://app.todoist.com/app/task/EXAMPLE_TASK_ID', hint: 'Example task' },
  }),
  appTemplate({
    id: 'spotify', name: 'Spotify', schemes: ['spotify:'],
    description: 'Open a track, album, artist, playlist, show, or episode in Spotify.',
    app: { placeholder: 'spotify:track:0000000000000000000000', help: 'Content URI, with colons and no double slash.', warning: 'Opening content does not guarantee playback. Availability depends on the app, account, and region.' },
    web: { placeholder: 'https://open.spotify.com/track/0000000000000000000000', help: 'The same content type and ID on Spotify.', warning: 'Spotify HTTPS links may also hand off to the app instead of staying in a browser.' },
    hint: { placeholder: 'Example track', help: 'Content title or other listening context.' },
    patterns: { 'app-url': 'spotify:{track|album|artist|playlist|show|episode}:{case-sensitive-base62-id}', 'web-url': 'https://open.spotify.com/{same-type}/{same-id}', hint: '{content-context}' },
    guidance: [
      'Prefer the actual Spotify uri and external_urls.spotify when supplied. Otherwise use the same content type and case-sensitive nonempty base62 ID in both destinations. The native URI is opaque: spotify:track:{id}, not spotify://track/{id}.',
      'Supported types are track, album, artist, playlist, show, and episode only. Local files, search, playback commands, user/profile links, and legacy multipart URIs are outside this template.',
      'Opening content is not a playback guarantee. The installed client, account, region, and browser policy still matter. The HTTPS fallback may itself offer or trigger app handoff.',
    ],
    sources: [
      { title: 'Spotify URIs and IDs', url: 'https://developer.spotify.com/personal/documentation/web-api/concepts/spotify-uris-ids', note: 'Opaque native URI and HTTPS content URL formats.' },
      { title: 'iOS content linking', url: 'https://developer.spotify.com/personal/documentation/ios/tutorials/content-linking', note: 'Installed-client content handoff, not automatic playback.' },
      { title: 'Android content linking', url: 'https://developer.spotify.com/personal/documentation/android/tutorials/content-linking', note: 'Platform-specific client handoff.' },
      { title: 'Playlist object', url: 'https://developer.spotify.com/personal/documentation/web-api/reference/get-playlist', note: 'uri and external_urls.spotify; show and episode objects expose the same fields.' },
    ],
    example: { 'app-url': 'spotify:track:0000000000000000000000', 'web-url': 'https://open.spotify.com/track/0000000000000000000000', hint: 'Example track' },
  }),
  appTemplate({
    id: 'figma', name: 'Figma', schemes: ['figma:'],
    description: 'Open an individual Figma file, with its existing web link as a fallback.',
    app: { placeholder: 'figma://file/EXAMPLEFigmaFileKey1234?node-id=1-2', help: 'File key and copied node-id, if present.', warning: 'Desktop integration evidence covers macOS/Windows, not a formal vendor URI contract or a mobile/Linux guarantee.' },
    web: { placeholder: 'https://www.figma.com/design/EXAMPLEFigmaFileKey1234/Example?node-id=1-2', help: 'Actual design or legacy file URL for the same key.' },
    hint: { placeholder: 'Example design file', help: 'File name or node context.' },
    patterns: { 'app-url': 'figma://file/{file-key}?node-id={url-encoded-existing-node-id}', 'web-url': '{actual-https-figma.com-or-www.figma.com-design-or-file-url-for-same-key}', hint: '{file-or-node-context}' },
    guidance: [
      'Build the native URI with file as its authority: figma://file/{file-key}. Do not blindly replace the web scheme, use www.figma.com as the native host, use an unverified native /design route, or use triple slashes.',
      'Use the actual HTTPS /design/{same-key}/{name} or legacy /file/{same-key}/{name} link on figma.com or www.figma.com. Preserve its query and fragment. Copy a node-id without changing its spelling: modern hyphens and internal colons are not interchangeable guesses. Omit the native node-id query if none exists.',
      'Only individual files are supported, not Community, plugin, login, or action links. Native evidence is a maintained desktop integration, not a formal vendor URI contract. The recipient needs the macOS/Windows desktop app and file access; no mobile or Linux guarantee is made.',
    ],
    sources: [
      { title: 'Maintained Figma desktop integration', url: 'https://github.com/raycast/extensions/blob/e6febffbdfa0ebee0f627552c47d531bc49fddfb/extensions/figma-files/src/components/OpenPageAction.tsx', note: 'Pinned source pairs figma://file/{key} with the HTTPS file link.' },
      { title: 'Guide to files and folders', url: 'https://help.figma.com/hc/en-us/articles/1500005554982-Guide-to-files-and-folders', note: 'Official file context and sharing.' },
      { title: 'Troubleshoot opening desktop links', url: 'https://help.figma.com/hc/en-us/articles/22850791655831-Troubleshoot-opening-links-in-the-Desktop-app', note: 'Desktop/browser restrictions.' },
      { title: 'Figma desktop app', url: 'https://help.figma.com/hc/en-us/articles/5601429983767-Guide-to-the-Figma-desktop-app', note: 'Supported desktop platforms, not a native URI specification.' },
    ],
    example: { 'app-url': 'figma://file/EXAMPLEFigmaFileKey1234?node-id=1-2', 'web-url': 'https://www.figma.com/design/EXAMPLEFigmaFileKey1234/Example?node-id=1-2', hint: 'Example design file' },
  }),
  appTemplate({
    id: 'miro', name: 'Miro', schemes: ['miroapp:'],
    description: 'Open a copied Miro board link in the desktop app.',
    app: { placeholder: 'miroapp://miro.com/app/board/EXAMPLE_BOARD_ID/', help: 'Actual board URL with only its scheme changed.', warning: 'Community-documented macOS/Windows desktop handoff needs a registered user. No mobile/Linux or exact-focus guarantee.' },
    web: { placeholder: 'https://miro.com/app/board/EXAMPLE_BOARD_ID/', help: 'Original board URL, including its query and escapes.' },
    hint: { placeholder: 'Example board', help: 'Board name or workspace context.' },
    patterns: { 'app-url': 'miroapp://miro.com/app/board/{board-id}/{original-query-and-fragment}', 'web-url': 'https://miro.com/app/board/{same-board-id}/{original-query-and-fragment}', hint: '{board-context}' },
    guidance: [
      'For an actual https://miro.com/app/board/{id}/ link, change only https: to miroapp:. Preserve the existing encoded board ID, path, query, and fragment. miro: and invented /open routes are not verified aliases.',
      'The native format is documented in Miro vendor-community support and corroborated desktop integrations, not a universal platform contract. It targets the macOS/Windows desktop app and registered users, with no native Linux/mobile or exact board-focus promise.',
      'The same-item HTTPS fallback is the original board link. Opening it still requires the appropriate Miro account and board permissions.',
    ],
    sources: [
      { title: 'Miro community desktop board link', url: 'https://community.miro.com/ask-the-community-45/how-to-open-miro-board-from-url-in-windows-app-612', note: 'Vendor-community evidence for miroapp scheme replacement.' },
      { title: 'Miro community board URL integration', url: 'https://community.miro.com/ask-the-community-45/opening-a-board-url-in-the-desktop-app-by-passing-it-as-a-parameter-14254', note: 'Corroborating community evidence, not an official URI contract.' },
      { title: 'Miro desktop app', url: 'https://help.miro.com/hc/en-us/articles/360017572854-Desktop-app', note: 'Official desktop platform and account limitations.' },
    ],
    example: { 'app-url': 'miroapp://miro.com/app/board/EXAMPLE_BOARD_ID/', 'web-url': 'https://miro.com/app/board/EXAMPLE_BOARD_ID/', hint: 'Example board' },
  }),
  ...[
    ['word', 'Word', 'ms-word:', 'document', 'docx'],
    ['excel', 'Excel', 'ms-excel:', 'workbook', 'xlsx'],
    ['powerpoint', 'PowerPoint', 'ms-powerpoint:', 'presentation', 'pptx'],
  ].map(([id, name, scheme, kind, extension]) => officeTemplate(id, name, scheme, kind, extension)),
  appTemplate({
    id: 'teams', name: 'Microsoft Teams', schemes: ['msteams:'],
    description: 'Open a copied Teams channel, message, or existing chat, without creating an action.',
    app: { placeholder: 'msteams://teams.microsoft.com/l/channel/{channel-id}/{name}?groupId={group-id}&tenantId={tenant-id}', help: 'Teams Copy Link with only HTTPS changed to msteams.', warning: 'Desktop handoff needs the right account and tenant. Address-bar URLs, new chats, calls, and scheduling are not supported.' },
    web: { placeholder: 'https://teams.microsoft.com/l/channel/{channel-id}/{name}?groupId={group-id}&tenantId={tenant-id}', help: 'The same original Teams Copy Link.', warning: 'The HTTPS destination may show an app-choice page rather than a browser-only view.' },
    hint: { placeholder: 'Example channel · example tenant', help: 'Channel, message, chat, or tenant context.' },
    patterns: { 'app-url': 'msteams://teams.microsoft.com/l/channel/{encoded-channel-id}/{encoded-name}?groupId={group-guid}&tenantId={tenant-guid}', 'web-url': 'https://teams.microsoft.com/l/channel/{same-encoded-channel-id}/{same-encoded-name}?groupId={same-group-guid}&tenantId={same-tenant-guid}', hint: '{channel-message-or-existing-chat-context}' },
    guidance: [
      'Start with an actual Teams Copy Link, not an address-bar URL. For documented channel, message, or existing-chat navigation routes under teams.microsoft.com/l/, change only https: to msteams:. Do not use msteams:https://... or teams.live.com.',
      'A channel route is /l/channel/{encoded-channel-id}/{encoded-name}?groupId={GUID}&tenantId={GUID}. Existing message routes are /l/message/{encoded-channel-or-chat-id}/{message-id}; existing chats use /l/chat/{encoded-chat-id}/conversations. Preserve copied navigation parameters; never invent tenant or group IDs. Private/shared channels may include ngc=true and allowXTenantAccess=true (boolean true/false only). Chat-message links may include context={"contextType":"chat"}; encode that JSON query value first and retain no extra context actions.',
      'Encode inner channel/name segments first. For example, 19:EXAMPLE_CHANNEL@thread.tacv2 becomes 19%3AEXAMPLE_CHANNEL%40thread.tacv2, then its percent signs become %25 in the outer app-url. Keep the original HTTPS query and escapes for the same destination.',
      'Calls, scheduling, installs, new-chat /l/chat/0/0 routes, and prepopulated actions such as users or message are excluded. This is documented desktop handoff and needs the right account/tenant and access. HTTPS may show an app-choice page; it is not guaranteed browser-only.',
    ],
    sources: [
      { title: 'Teams deep links', url: 'https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/deep-links', note: 'Deep link construction, desktop msteams handoff, and account limitations.' },
      { title: 'Deep link to Teams navigation', url: 'https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/deep-link-teams', note: 'Copy Link versus address-bar URL, channel/message/chat navigation.' },
    ],
    example: { 'app-url': 'msteams://teams.microsoft.com/l/channel/19%3AEXAMPLE_CHANNEL%40thread.tacv2/Example%20channel?groupId=11111111-1111-4111-8111-111111111111&tenantId=22222222-2222-4222-8222-222222222222', 'web-url': 'https://teams.microsoft.com/l/channel/19%3AEXAMPLE_CHANNEL%40thread.tacv2/Example%20channel?groupId=11111111-1111-4111-8111-111111111111&tenantId=22222222-2222-4222-8222-222222222222', hint: 'Example channel · example tenant' },
  }),
  appTemplate({
    id: 'vscode', name: 'VS Code', schemes: ['vscode:', 'vscode-insiders:'],
    description: 'Open an absolute local file path in VS Code, with a line and column when known.',
    app: { placeholder: 'vscode://file/c:/Example/project/README.md:12:1', help: 'Absolute local file path, then positive line and column.', warning: 'The path must exist on the recipient’s computer. Opening files or workspaces may activate tools; retain Workspace Trust.' },
    web: { placeholder: 'A separately verified HTTPS view of this resource', help: 'Verified web view of the same resource and version.', warning: 'Local files have no universal web equivalent. Leave this empty unless a real same-resource URL is known; vscode.dev/redirect is only a desktop launcher.' },
    hint: { placeholder: 'c:/Example/project/README.md · line 12', help: 'File path and location context.' },
    patterns: { 'app-url': 'vscode://file/{absolute-file-path}:{positive-line}:{positive-column}', 'web-url': '{separately-verified-https-same-resource-and-version-or-omit}', hint: '{local-path-and-location-context}' },
    guidance: [
      'Use vscode://file/{absolute-file-path}, or the documented vscode-insiders: alternative. Line and column are positive integers and may be omitted when unknown. Encode spaces in path components, while preserving drive, slash, and line/column colons before encoding the complete outer app-url.',
      'Examples include vscode://file/c:/Example/project/README.md:12:1 and vscode://file/Example/project/README.md:12:1 for an absolute POSIX path. These fictional files must be replaced with authorized paths that exist on the recipient’s device.',
      'There is no universal HTTPS fallback for a local file. Omit web-url unless separately supplied and verified to identify the same resource and version. Never invent a GitHub repository, ref, or path. https://vscode.dev/redirect?url= is a desktop launcher, not a browser resource.',
      'Only the file authority is supported. Extension commands, clone, settings, remote, and agent handlers are excluded, as are query and fragment actions. Opening a file/workspace can activate tools; preserve VS Code Workspace Trust and do not bypass its prompts.',
    ],
    sources: [
      { title: 'Opening VS Code with URLs', url: 'https://code.visualstudio.com/docs/configure/command-line', note: 'Documented file URL, positions, and vscode-insiders scheme.' },
      { title: 'Workspace Trust', url: 'https://code.visualstudio.com/docs/editing/workspaces/workspace-trust', note: 'Opening files/workspaces can activate tooling. Trust is not granted by a link.' },
    ],
    example: { 'app-url': 'vscode://file/c:/Example/project/README.md:12:1', hint: 'c:/Example/project/README.md · line 12' },
  }),
  appTemplate({
    id: 'zoom', name: 'Zoom', schemes: ['zoommtg:'],
    description: 'Try a legacy desktop meeting-join URI, keeping the actual HTTPS invitation available.',
    app: { placeholder: 'zoommtg://zoom.us/join?action=join&confno=00000000000', help: 'Existing authorized desktop join URI or meeting ID.', warning: 'Legacy, unsupported integration: best-effort desktop only. Omit passcodes by default and use the app prompt.' },
    web: { placeholder: 'https://zoom.us/j/00000000000', help: 'Original HTTPS invitation for the same meeting.', warning: 'Keep the original host and query. Do not convert an opaque invite pwd token into a native passcode. Web join depends on host policy.' },
    hint: { placeholder: 'Fictional demo meeting', help: 'Meeting title or other non-secret context.' },
    patterns: { 'app-url': 'zoommtg://zoom.us/join?action=join&confno={numeric-meeting-id}', 'web-url': 'https://{actual-zoom-host}/j/{same-meeting-id}{original-query}', hint: '{non-secret-meeting-context}' },
    guidance: [
      'The desktop zoommtg://zoom.us/join?action=join&confno={digits} shape is legacy and best-effort. Zoom staff explicitly describe direct client URI integration as unsupported; do not present it as a stable supported integration or a successful join.',
      'Use the original actual HTTPS /j/{same-meeting-id} invitation as web-url, retaining its actual Zoom host and query. HTTPS may show an app-choice page; browser join depends on host policy.',
      'Default to no native pwd and let the app prompt. Only retain native pwd from an already-working authorized native URI. Never translate an opaque HTTPS invite pwd token into plaintext or the reverse: percent encoding is not Zoom’s encoded-password format. Do not put secrets in shared links or hints.',
      'Exclude start/host/ZAK, webinar, registrant, and other action routes. Do not automatically substitute the mobile zoomus scheme. The installed desktop client, browser policy, meeting access, and account requirements still apply.',
    ],
    sources: [
      { title: 'Zoom client support', url: 'https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060732', note: 'Current support search snippet references zoommtg; full article availability varies.' },
      { title: 'Zoom client URL scheme discussion', url: 'https://devforum.zoom.us/t/which-zoom-client-url-schemes-parameters-are-required/33484', note: 'Vendor-staff legacy join format evidence.' },
      { title: 'Zoom native password discussion', url: 'https://devforum.zoom.us/t/password-bug-with-zoommtg/32808', note: 'Native password handling is not the opaque HTTPS invite token format.' },
      { title: 'Unsupported direct URI integration', url: 'https://devforum.zoom.us/t/is-there-a-documentation-of-the-zoommtg-parameters/67755', note: 'Vendor staff explicitly call this unsupported.' },
      { title: 'Zoom scheme support limits', url: 'https://devforum.zoom.us/t/zoom-url-scheme-query/50832', note: 'Further vendor-staff statement that this integration is unsupported.' },
      { title: 'Encoded meeting invite passwords', url: 'https://devforum.zoom.us/t/ability-to-include-password-on-url-using-get-parameter/11818', note: 'Opaque invite pwd tokens must not be guessed from a passcode.' },
    ],
    example: { 'app-url': 'zoommtg://zoom.us/join?action=join&confno=00000000000', 'web-url': 'https://zoom.us/j/00000000000', hint: 'Fictional demo meeting' },
  }),
  appTemplate({
    id: 'apple-maps', name: 'Apple Maps', schemes: ['maps:'],
    description: 'Show a coordinate pin, not directions or navigation actions.',
    app: { placeholder: 'maps://?ll=0,0&q=Fictional%20Demo%20Pin', help: 'Hostless maps URI with latitude, longitude, and label.', warning: 'Requires an installed Apple Maps handler. Native syntax is source-evidenced, not a universal Android/Windows contract.' },
    web: { placeholder: 'https://maps.apple.com/place?coordinate=0,0&name=Fictional%20Demo%20Pin', help: 'Apple Maps place URL with the same coordinates and label.', warning: 'The official modern HTTPS format targets iOS 18.4+, macOS 15.4+, and watchOS 11.4+. It may hand off to Maps.' },
    hint: { placeholder: 'Fictional Demo Pin · 0, 0', help: 'Pin label or coordinate context.' },
    patterns: { 'app-url': 'maps://?ll={latitude},{longitude}&q={url-encoded-label}', 'web-url': 'https://maps.apple.com/place?coordinate={same-latitude},{same-longitude}&name={same-url-encoded-label}', hint: '{pin-context}' },
    guidance: [
      'Use only a coordinate pin: maps://?ll={latitude},{longitude}&q={encoded-label}. The native URI has no host and no path. ll is required once; q may be omitted. Latitude must be finite and between -90 and 90; longitude between -180 and 180.',
      'The corresponding modern HTTPS destination is https://maps.apple.com/place?coordinate={same-latitude},{same-longitude}&name={encoded-label}. Omit name when no label is supplied. Encode each label first, then encode each complete URL in the outer fragment. Do not add directions, reports, tracking, or other actions.',
      'Apple officially documents the modern HTTPS format for iOS 18.4+, macOS 15.4+, and watchOS 11.4+, not this native contract. The maps:// handler is evidenced by Apple client source and maintained integration source. An installed Apple handler is needed; no native Android/Windows promise is made. The HTTPS URL may also hand off to Maps.',
    ],
    sources: [
      { title: 'Apple unified Maps URLs', url: 'https://developer.apple.com/documentation/mapkit/unified-map-urls.md', note: 'Official modern HTTPS place syntax and OS minimums, not a maps:// native specification.' },
      { title: 'Deployed Apple Maps client', url: 'https://maps.apple.com/static/shell.js?appVersion=1.8.293', note: 'Vendor client defines MapsApp maps:// separately from HTTPS.' },
      { title: 'Maintained map-link integration', url: 'https://github.com/tschoffelen/react-native-map-link/blob/c0e2aef5ef82736aae7f25a1eb317206c3b44ab3/src/utils.ts#L339-L357', note: 'Pinned source corroborates native coordinate links. Handler registration alone is not a launch test.' },
    ],
    example: { 'app-url': 'maps://?ll=0,0&q=Fictional%20Demo%20Pin', 'web-url': 'https://maps.apple.com/place?coordinate=0,0&name=Fictional%20Demo%20Pin', hint: 'Fictional Demo Pin · 0, 0' },
  }),
];

export function getTemplate(id) {
  const template = TEMPLATES.find(item => item.id === id);
  if (!template) throw new Error('Unknown template.');
  return template;
}

export function templateValues(id, input = {}) {
  return Object.fromEntries(Object.entries(getTemplate(id).fields).map(([key, field]) => [
    key, field.enabled ? input[key] ?? field.defaultValue ?? '' : '',
  ]));
}

function validateTemplateWeb(id, link) {
  if (!link['web-url']) return;
  const web = new URL(link['web-url']);
  const app = link['app-url'] ? new URL(link['app-url']) : null;
  const host = name => web.hostname === name && !web.port;
  const mirrored = () => !app || app.href.slice(app.protocol.length) === web.href.slice(6);
  let valid = true;
  switch (id) {
    case 'notion':
      validateLink({ 'app-url': web.href.replace(/^https:/, 'notion:') });
      valid = mirrored();
      break;
    case 'todoist': {
      const task = web.pathname.match(/^\/app\/task\/([^/]+)$/);
      valid = host('app.todoist.com') && task && (!app || decodeURIComponent(task[1]) === app.searchParams.get('id'));
      break;
    }
    case 'spotify': {
      const content = web.pathname.match(/^\/(track|album|artist|playlist|show|episode)\/([A-Za-z0-9]+)$/);
      valid = host('open.spotify.com') && content && (!app || app.href === `spotify:${content[1]}:${content[2]}`);
      break;
    }
    case 'figma': {
      const file = web.pathname.match(/^\/(?:design|file)\/([^/]+)(?:\/[^/]*)?$/);
      valid = (host('www.figma.com') || host('figma.com')) && file && (!app || (file[1] === app.pathname.slice(1)
        && (!app.searchParams.has('node-id') || (web.searchParams.getAll('node-id').length === 1
          && web.searchParams.get('node-id') === app.searchParams.get('node-id')))));
      break;
    }
    case 'miro':
      valid = host('miro.com') && /^\/app\/board\/[^/]+\/?$/.test(web.pathname) && mirrored();
      break;
    case 'teams':
      validateLink({ 'app-url': web.href.replace(/^https:/, 'msteams:') });
      valid = mirrored();
      break;
    case 'vscode':
      valid = !(host('vscode.dev') && /^\/redirect\/?$/.test(web.pathname));
      break;
    case 'zoom': {
      const meeting = web.pathname.match(/^\/j\/([0-9]+)$/);
      valid = /^(?:[a-z0-9-]+\.)*zoom\.us$/i.test(web.hostname) && !web.port && meeting
        && (!app || meeting[1] === app.searchParams.get('confno'));
      break;
    }
    case 'apple-maps': {
      const coordinate = web.searchParams.get('coordinate');
      const pin = `maps://?ll=${encodeURIComponent(coordinate ?? '')}${web.searchParams.has('name') ? `&q=${encodeURIComponent(web.searchParams.get('name'))}` : ''}`;
      validateLink({ 'app-url': pin });
      valid = host('maps.apple.com') && web.pathname === '/place'
        && [...web.searchParams.keys()].every(key => ['coordinate', 'name'].includes(key) && web.searchParams.getAll(key).length === 1)
        && (!app || (coordinate.split(',').every((value, i) => Number(value) === Number(app.searchParams.get('ll').split(',')[i]))
          && web.searchParams.get('name') === app.searchParams.get('q')));
      break;
    }
  }
  if (!valid) throw new Error(`Use a verified same-item ${getTemplate(id).name} web URL, or leave Web URL empty. Choose Generic for other fallback formats.`);
}

export function templateInput(id, input) {
  const template = getTemplate(id);
  for (const [key, field] of Object.entries(template.fields)) {
    if (!field.enabled && String(input[key] ?? '').trim()) {
      throw new Error(`${template.name} does not use ${key}.`);
    }
  }
  const link = validateLink(input);
  if (link['app-url'] && template.schemes && !template.schemes.includes(new URL(link['app-url']).protocol)) {
    throw new Error(`Use a ${template.name} app URL or choose Generic for another app.`);
  }
  validateTemplateWeb(id, link);
  return link;
}
