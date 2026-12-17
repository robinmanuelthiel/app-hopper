# App Hopper 🦗

**One link. To the app or the web.**

Have Outlook on one computer but not another? You or your agent can combine the app and web links for the same email into one HTTPS link. App Hopper tries the app first. If it doesn’t open, choose **Open in Web** to read the message in your browser. The web option appears only when a web link is included.

**[Open App Hopper](https://hopinto.app/)**

**[Teach your agent](https://hopinto.app/teach/)** · [Agent skill](skills/app-hopper/SKILL.md)

The homepage includes five compact, wrapping public examples: Spotify’s *Never Gonna Give You Up*, an Apple Maps Eiffel Tower pin, Wikipedia’s Apollo 11 article (iOS), NASA’s Curious Universe in Apple Podcasts (Mac), and the official Telegram News channel. Each link opens a launch page in a new tab with a descriptive hint and a same-item browser view, not a file download. Browser views are public; native clients still need the supported platform, an installed handler, and any required account. The examples sit below **Teach your agent** on desktop and below the full-width form on mobile. They are separate from the fictional template and skill examples.

Public example format evidence:
- [Wikipedia iOS handler](https://github.com/wikimedia/wikipedia-ios/blob/08b40ef031ee98a1367ab1058a7790057622ebeb/WikipediaUnitTests/Code/NSUserActivity%2BWMFExtensionsTest.m#L21-L25) pairs `wikipedia:` with the same article URL.
- [Apple Podcasts vendor client](https://podcasts.apple.com/assets/index~28gBGKMGJZ.js) uses `podcasts:` on macOS 10.15+; iOS uses a different scheme.
- [Telegram public username links](https://core.telegram.org/api/links#public-username-links) document `tg://resolve?domain=…`; the [public channel preview](https://t.me/s/telegram) publishes that same native link.

## Templates

Start with **Generic**, the default, or choose an **App template**. Each field has guidance above its input, including the native URI shape for App URL, and a right-aligned optional marker below; the small **Fill example** link fills a fictional example. Yellow field warnings are reserved for essential limitations, such as an unavailable Web URL. General compatibility and platform notes stay in the agent guidance and format reference. Inapplicable inputs are disabled and never enter generated links; their field stays visible when it has a warning. Each app keeps its own draft, and the card smoothly resizes when switching apps (unless reduced motion is preferred).

- **Generic:** any native app scheme, including unknown/custom schemes; optional app name, web fallback, and hint. Executable, file, web, and browser-internal URLs are blocked in the app field.
- **Obsidian:** `obsidian://open` with a vault and note path. Web URL is unavailable; use only the full vault-relative file path (including `.md`) as the hint, with no extra text. For a note that already has a published web version, use Generic.
- **Outlook:** a message deep link and an optional existing Outlook web link. The fictional example illustrates the syntax, not universal exact-message support.
- **Notion:** copied workspace pages via `notion://app.notion.com/p/{page-id}` and the same HTTPS page. Legacy `notion.so` workspace pages are supported. Preserve query/view/fragment/escapes; do not convert published sites, Mail, Calendar, or help pages, or derive page IDs from databases.
- **Todoist:** existing tasks via `todoist://task?id={current-opaque-task-id}` and `https://app.todoist.com/app/task/{same-id}`. IDs are strings; no old numeric-ID conversion or task creation. Requires desktop 9.2.0+ or a supported Android/iOS client.
- **Spotify:** `spotify:{type}:{id}` (no `//`) paired with `https://open.spotify.com/{type}/{same-id}` for track, album, artist, playlist, show, or episode only. IDs are case-sensitive base62; prefer actual `uri`/`external_urls.spotify`. Opening does not guarantee playback; HTTPS may also hand off to the app.
- **Figma:** `figma://file/{file-key}` with a copied `node-id` when known, paired with the actual same-file HTTPS `/design/` or legacy `/file/` URL on `figma.com` or `www.figma.com`. Do not scheme-replace the web host or guess node-ID transformations. Native evidence is a maintained macOS/Windows desktop integration, not a formal vendor URI contract or mobile/Linux guarantee.
- **Miro:** replace only the scheme in an actual `https://miro.com/app/board/{id}/` link with `miroapp:`. Preserve board ID, query, and escapes. Community-documented macOS/Windows desktop integration needs a registered user; no native Linux/mobile or exact-focus guarantee.
- **Word, Excel, PowerPoint:** view-only `ms-word:ofv|u|{direct-HTTPS-document}`, `ms-excel:ofv|u|{direct-HTTPS-workbook}`, and `ms-powerpoint:ofv|u|{direct-HTTPS-presentation}`. These are opaque URIs without `//`; preserve the full embedded URL and query. Use canonical/direct files, not viewer/share redirects. Prefer a separately known same-item Office Online `webUrl` as fallback; a direct file fallback can download instead of opening an editor. Editing, creation, callbacks, extra pipe arguments, and nested non-HTTPS URLs are blocked. View mode is not a sandbox or access grant.
- **Microsoft Teams:** change only the scheme of an actual Teams Copy Link to `msteams://teams.microsoft.com/l/...`, retaining the original HTTPS fallback. Only channel, message, and existing-chat navigation is supported (including documented private/shared-channel boolean flags and chat-message context), not address-bar URLs, new chats, calls, scheduling, installs, or prefilled actions. Desktop handoff needs the right account/tenant. HTTPS may show an app-choice page.
- **VS Code:** `vscode://file/{absolute-file-path}` with positive line/column suffixes when known; `vscode-insiders:` is also supported. The path must exist on the recipient’s computer. Web fallback remains editable but is empty in the example: supply only a separately verified view of the same resource/version. Never invent a GitHub path; `vscode.dev/redirect` is a desktop launcher, not a web view. Commands/clone/settings/remote/agent handlers are excluded. Preserve Workspace Trust: opening files or workspaces may activate tools.
- **Zoom:** legacy best-effort desktop `zoommtg://zoom.us/join?action=join&confno={digits}`, paired with the original same-meeting HTTPS `/j/{id}` invitation, including its actual host/query. Zoom staff call direct client URI integration unsupported. Omit native passcodes by default and use the app prompt; only retain `pwd` from an already-working authorized native URI. Never translate an opaque web invite token to a native passcode or automatically substitute a mobile scheme. Host/start/ZAK/webinar/registrant actions are excluded. Web join depends on host policy.
- **Apple Maps:** a coordinate pin only: hostless `maps://?ll={lat},{lon}&q={encoded-label}` and `https://maps.apple.com/place?coordinate={same-lat},{same-lon}&name={encoded-label}`. Validate finite coordinate ranges, not directions or other actions. Native syntax is source-evidenced and requires an installed Apple handler, with no native Android/Windows promise. Official modern HTTPS documentation targets iOS 18.4+, macOS 15.4+, and watchOS 11.4+; HTTPS may hand off to Maps.


The catalog contains fifteen templates including Generic, Obsidian, and Outlook. All template and skill examples are fictional and contain no real/private resource IDs or passcodes. [Format references](skills/app-hopper/references/templates.md) distinguish official documentation from maintained-source or community evidence. Templates are creation aids, not a field in the URL. Existing links keep working, including Generic Obsidian links with an explicitly supplied web fallback. Known-scheme navigation/action restrictions also run when parsing shared links, because generated links do not carry a template ID. Specialized forms check known web shapes and matching IDs where possible, but cannot verify resource existence, access, installation, or arbitrary same-item Office/VS Code web views. Generic still accepts unknown native schemes and independently verified fallback formats.

## How it works

The landing page is a generator with four fields:

- `app-url`: an app's complete deep link. App Hopper tries opening it automatically and keeps an **Open in App** retry button available.
- `web-url`: an optional HTTPS fallback. When supplied, an **Open in Web** button appears. It never redirects to the web automatically.
- `hint`: optional plain text, such as a note path or instructions, with a copy button on the link page. No Markdown or HTML is interpreted.
- `app-name`: an optional readable name for the opening heading, especially for custom apps. Known app names are recognized when omitted. Maximum 80 characters, on one line.

All fields are optional, but at least one of `app-url`, `web-url`, or `hint` must be nonempty. An app name alone is not a destination. A hint-only link works too. Links are constructed and resolved entirely from the URL fragment; nothing needs to be registered or saved.

Construct links as text. No code execution is required. Append `#` to the base URL, then join the nonempty `key=encoded-value` fields with `&`:

```text
https://hopinto.app/#app-url=myapp%3A%2F%2Fopen%2F42&hint=Projects%2FIdeas.md&app-name=My%20app
```

Percent-encode each complete value once: `:` → `%3A`, `/` → `%2F`, `?` → `%3F`, `=` → `%3D`, `&` → `%26`, `#` → `%23`, `+` → `%2B`, `%` → `%25`, and spaces → `%20` (or `+` in the outer fragment). Leave letters, digits, `-._~` unchanged. UTF-8 percent-encode other characters. Existing inner URL escapes need an outer layer: an inner `%20` becomes `%2520` when wrapped. Do not put destinations before `#`. See the [skill](skills/app-hopper/SKILL.md) for complete plain-text examples for each template.

## App schemes

Generic accepts native app schemes without a registry entry, including unknown ones. Familiar examples are Obsidian (`obsidian://open` only), Outlook (`ms-outlook:`), Apple Mail (`message:`), email composition (`mailto:`), Notion (`notion:`), and Apple Notes (`applenotes:`). Executable, file, web, and browser-internal schemes are blocked by `site/src/links.js`; HTTPS belongs in `web-url`.

These are allowed schemes, not a guarantee that every app, OS, or URL format supports a particular operation. Supply a deep link that works on the recipient's device. In particular, opening an exact Outlook message is platform/account dependent, and Apple Mail message links are primarily a macOS feature. App Hopper cannot grant access to a mailbox, vault, or private page.

## Browser limitations

Automatic opening is best-effort. Browsers and messenger webviews may require a tap on **Open in App**, a confirmation prompt, or opening the page in Safari/Chrome. An unavailable app may produce a browser error. There is no reliable general-purpose app-installation detection, so App Hopper does not use a timer to redirect to the web or claim that an app opened successfully.

Obsidian has no automatic web equivalent: provide a hint unless the note already has a web-accessible version. App Hopper never publishes note contents.

The launch page uses the available viewport height, including mobile browser chrome/safe-area insets, with app/web actions first. Long hints scroll within their own bounded region; the link-details control and create-link shortcut sit outside the white card. URLs and safety information are in a separate details dialog. The generator and agent documentation remain ordinary scrollable pages.

## Privacy

- No backend, database, analytics, cookies, local storage, external fonts, or third-party JavaScript.
- Destinations and hints live after `#`. Browsers do not include the fragment in HTTP requests to the hosting server. Ordinary hosting logs therefore do not receive those fields.
- This is not encryption. Anyone with the complete link can read it. Your browser history, extensions, and the messenger carrying the link may retain or inspect it. Do not include passwords, tokens, or other secrets.
- GitHub Pages still receives connection metadata such as your IP address when serving the static files. Your device contacts the destination when opening it.
- A no-referrer policy prevents sending the page address as a referrer. The content security policy blocks network requests from JavaScript and external resources.
- URLs are validated before launch, unsafe scheme categories are blocked, web fallbacks require HTTPS without embedded credentials, and hints are rendered as plain text. Unknown native schemes are intentionally accepted. Only open links from senders you trust: installed handlers can perform actions, and web destinations may be malicious. Validation cannot prove an arbitrary scheme is safe.

The header’s GitHub mark is from [Primer Octicons](https://github.com/primer/octicons), under its [MIT license](site/assets/octicons-LICENSE.txt).

## Social preview

The homepage ships static Open Graph and large-image card metadata with a public 1200 × 630 PNG. Previews always show App Hopper branding, never fragment destinations or hints. Artwork source: `scripts/social-preview.html`. To regenerate, connect an isolated Chromium debugging endpoint and run `CDP_URL=http://127.0.0.1:9222 node scripts/render-social-preview.mjs` with `playwright-core` available (or set `PLAYWRIGHT_MODULE` to its module path). Rendering is optional development tooling, not a site or deployment dependency.

## Teach your agent

The homepage’s **Built for AI Agents** section explains why agents should send these links. The Teach page presents the same rationale directly below its title. The skill tells your AI agent to use App Hopper when mentioning or sharing supported items, without fabricating unknown native URLs. The repository is both a Claude Code plugin/marketplace and a standard Agent Skills collection. It ships one skill, `skills/app-hopper/SKILL.md`, explaining the general URL contract, plain-text encoding, privacy, and every template with patterns and fictional examples. The generated [format reference](skills/app-hopper/references/templates.md) records supporting sources and platform caveats. No hooks, MCP servers, or runtime agent executables are registered.

### Claude Code

In a Claude Code session:

```text
/plugin marketplace add robinmanuelthiel/app-hopper
/plugin install app-hopper@app-hopper
```

Then ask for an App Hopper link, or invoke `/app-hopper:app-hopper`. To receive updates automatically, open `/plugin` → **Marketplaces** → **app-hopper** and enable auto-update. Third-party marketplaces default to off. New versions load next session or with `/reload-plugins`.

Manual update from your shell:

```sh
claude plugin marketplace update app-hopper
claude plugin update app-hopper@app-hopper
```

See [Claude Code updates](https://code.claude.com/docs/en/plugins/install#keep-plugins-updated). This repository is its own marketplace; it does not need a listing in Anthropic's public directory.

### Skillshare

Install the portable skill and sync it to your existing configured targets:

```sh
skillshare install robinmanuelthiel/app-hopper -s app-hopper -g
skillshare sync -g
```

Update from the default upstream branch:

```sh
skillshare update app-hopper -g
skillshare sync -g
```

Skillshare remembers the source, but installation does not schedule updates, and sync alone does not fetch upstream changes. Use its normal update workflow or an approved scheduler for unattended updates. Existing target filters still apply. Alternatively, manage the complete plugin rather than a standalone skill:

```sh
skillshare plugin discover robinmanuelthiel/app-hopper -g --json
skillshare plugin add robinmanuelthiel/app-hopper --plugin app-hopper --name app-hopper --target claude -g --dry-run
# Review the preview, then repeat add without --dry-run.
skillshare plugin update app-hopper -g
```

Choose one installation route per client to avoid duplicate skills/plugins. Use `-p` instead of `-g` if you deliberately want a project-scoped installation supported by that client.

### Claude web/desktop and other agents

Download the [skill ZIP](https://hopinto.app/agent/app-hopper-skill.zip), then upload it through Claude's custom skills interface and enable it. Depending on the interface, this is **Customize → Skills** or **Plugins & skills**. Consult [Claude's current instructions](https://support.claude.com/en/articles/12512180-using-skills-in-claude); availability depends on account/organization policy. ZIP uploads are snapshots and must be re-uploaded to update.

For other Agent Skills-compatible tools, install the complete `skills/app-hopper/` folder, including `references/`, in the tool's skill directory. Merely pointing any agent at a repository URL cannot guarantee automatic installation or updates. The [Teach your agent page](https://hopinto.app/teach/) builds its preview and downloads from the repository's [canonical skill](skills/app-hopper/SKILL.md). CI checks that they match. The page does not need to fetch the file from GitHub at runtime.

## Add a template

1. Add an entry to **`site/src/templates.js`**. No UI rewrite or runtime dependency is needed. Use a unique kebab-case `id`, a `name` and `schemes` (`null` for unrestricted native schemes, or a list such as `['mailto:']`).
2. Define all four `fields`: `app-name`, `app-url`, `web-url`, `hint`. Each needs `enabled` and a `placeholder`; set `defaultValue` on the editable `app-name` to the readable app name, not on Generic. Explicitly cleared names must remain empty when switching drafts; every enabled field needs concise `help` text, displayed between its label and input. App URL help must show the template’s native URI shape, not a generic link description. The UI marks enabled fields as optional below the input, so do not repeat that in `help`. Any field can have an optional plain-text `warning`, displayed below the input and optional marker as a yellow hint with an exclamation mark. Reserve warnings for essential limitations, such as an unavailable destination; keep account, platform, and other compatibility notes in `guidance` instead. Set `enabled: false` for inapplicable inputs and omit them from `example` and `patterns`; add `warning` to explain why. A disabled field with a warning stays visible without an optional marker; otherwise it is hidden.
3. Provide `patterns` explaining the field syntax, `guidance` for agents that does not require code execution, and a valid `example` with fictional destinations. Explain platform/permission limits rather than implying universal app support. Preserve Generic as the first/default entry. Add `sources`, an array of `{ title, url, note }` evidence entries; use official format documentation or maintained source when possible and explain any evidence limits in `note`. Native and HTTPS examples must be distinct and identify the same resource where supported. Do not imply universal exact-item support. Use `appTemplate` for shared editable-name fields where appropriate; Office entries share their view-only helper. Add known scheme names to `APP_SCHEMES` in `site/src/links.js`, and restrict known unsafe actions without removing Generic support for unknown native schemes. Keep user-visible skill prose free of typographic thought dashes; retain ASCII hyphens in syntax and commands.
4. Run `npm run build:resources`. It regenerates the template sections in the canonical skill, the website's downloadable/displayed skill, format source references, and the upload ZIP from the same catalog. The ZIP includes the skill and its reference file. For general skill-procedure changes, edit only the text outside the generated template block in `skills/app-hopper/SKILL.md`.
5. Bump the version in **both `package.json` and `.claude-plugin/plugin.json`** whenever published skill content changes, so Claude can detect updates. Keep version metadata in the manifest, not duplicated in the marketplace entry.
6. Run `npm run check` and `npm test`; check every example, editable default names and deliberately cleared drafts, field warnings, smooth resizing/reduced motion, mobile form widths, and short-landscape launcher in a browser. Add focused tests only for new behavior or validation risks. Add native shape/action validation to `site/src/links.js`, not just the form, since the launcher has no template ID. Add specialized same-item web checks to `validateTemplateWeb` when a mapping is verified; leave separately supplied fallbacks honest when no mapping can be derived. Test all examples, nested query/fragment/percent encoding, rejected action routes and pipe injection, and original Generic/Obsidian regressions.
7. Submit a PR including the catalog change and generated resources. `npm run check` fails on missing/stale generated skill artifacts.

An entry follows this shape (expand each field as described above):

```js
{
  id: 'email', name: 'Email',
  schemes: ['mailto:'],
  fields: {
    'app-name': { enabled: true, defaultValue: 'Email', placeholder: 'Email', help: 'Display name for the opening heading.' },
    'app-url': { enabled: true, placeholder: 'mailto:hello@example.com', help: 'A mailto link with the recipient address.' },
    'web-url': { enabled: false, placeholder: 'Not used', warning: 'This template opens an email compose window, without a web fallback.' },
    hint: { enabled: true, placeholder: 'Compose a message to the example team', help: 'Context for the recipient.' },
  },
  patterns: { 'app-url': 'mailto:{url-encoded-recipient}', hint: '{context}' },
  guidance: ['Use an actual recipient supplied or verified for this request. Opening a compose window does not send email.'],
  example: { 'app-url': 'mailto:hello@example.com', hint: 'Compose a message to the example team' },
}
```

## Run locally

Node.js 22+ and Python 3 (standard library only) are used for development checks, packaging, and the local server. The deployed app needs neither. Generated agent assets are committed; deployment has no build/install step.

```sh
npm run check
npm test
npm run serve
```

Open `http://127.0.0.1:4173`. There are no packages to install. The web app is the `site/` directory; the rest is not deployed.

Optional packaging checks with the corresponding CLIs installed:

```sh
claude plugin validate . --strict
claude plugin validate .claude-plugin/plugin.json --strict
skillshare plugin discover . -g --json
```

## Deploy

Enable **Settings → Pages → Source → GitHub Actions**. Push to `main` to run the dependency-free tests and deploy `site/`. Pull requests run checks without deployment. Action versions are pinned to commit SHAs.

The same directory can be served by any static HTTPS host. GitHub Pages supports a custom domain without changing the link format. A domain has to be purchased/configured separately; none is required for the default Pages address.

The simple grasshopper logo is an editable SVG at `site/assets/grasshopper.svg`.
