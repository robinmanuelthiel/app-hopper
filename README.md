# App Hopper 🦗

**One link. Into your app.**

A tiny, static deep-link bridge with a local URL generator. Turn an app URL into an ordinary HTTPS link you can share in a messenger, with an optional browser fallback and a helpful hint.

**[Open App Hopper](https://robinmanuelthiel.github.io/app-hopper/)**

**[Teach your agent](https://robinmanuelthiel.github.io/app-hopper/teach/)** · [Agent skill](skills/app-hopper/SKILL.md)

## Templates

Start with **Generic**, the default, or choose an **App template**. Each field has guidance above its input and a right-aligned optional marker below; the small **Fill example** link below the app picker fills a fictional example. Yellow field warnings explain app-specific limitations. Inapplicable inputs are disabled and never enter generated links; their field stays visible when it has a warning. Each app keeps its own draft, and the card smoothly resizes when switching apps (unless reduced motion is preferred).

- **Generic:** any native app scheme, including unknown/custom schemes; optional app name, web fallback, and hint. Executable, file, web, and browser-internal URLs are blocked in the app field.
- **Obsidian:** `obsidian://open` with a vault and note path. Web URL is unavailable; use only the full vault-relative file path (including `.md`) as the hint, with no extra text. For a note that already has a published web version, use Generic.
- **Outlook:** a message deep link and an optional existing Outlook web link. The fictional example illustrates the syntax, not universal exact-message support.

Templates are creation aids, not a field in the URL. Existing links keep working, including Generic Obsidian links with an explicitly supplied web fallback.

## How it works

The landing page is a generator with four fields:

- `app-url`: an app's complete deep link. App Hopper tries opening it automatically and keeps an **Open in App** retry button available.
- `web-url`: an optional HTTPS fallback. When supplied, an **Open in Web** button appears. It never redirects to the web automatically.
- `hint`: optional plain text, such as a note path or instructions, with a copy button on the link page. No Markdown or HTML is interpreted.
- `app-name`: an optional readable name for the opening heading, especially for custom apps. Known app names are recognized when omitted. Maximum 80 characters, on one line.

All fields are optional, but at least one of `app-url`, `web-url`, or `hint` must be nonempty. An app name alone is not a destination. A hint-only link works too. Links are constructed and resolved entirely from the URL fragment; nothing needs to be registered or saved.

Construct links as text—no code execution required. Append `#` to the base URL, then join the nonempty `key=encoded-value` fields with `&`:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=myapp%3A%2F%2Fopen%2F42&hint=Projects%2FIdeas.md&app-name=My%20app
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

## Teach your agent

The repository is both a Claude Code plugin/marketplace and a standard Agent Skills collection. It ships one skill, `skills/app-hopper/SKILL.md`, explaining the general URL contract, encoding, privacy, and each template with patterns and fictional examples. No hooks, MCP servers, or runtime agent executables are registered.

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

Download the [skill ZIP](https://robinmanuelthiel.github.io/app-hopper/agent/app-hopper-skill.zip), then upload it through Claude's custom skills interface and enable it. Depending on the interface, this is **Customize → Skills** or **Plugins & skills**. Consult [Claude's current instructions](https://support.claude.com/en/articles/12512180-using-skills-in-claude); availability depends on account/organization policy. ZIP uploads are snapshots and must be re-uploaded to update.

For other Agent Skills-compatible tools, install the `skills/app-hopper/` folder in the tool's skill directory. Merely pointing any agent at a repository URL cannot guarantee automatic installation or updates. The [Teach your agent page](https://robinmanuelthiel.github.io/app-hopper/teach/) displays the full skill and provides copy/download options.

## Add a template

1. Add an entry to **`site/src/templates.js`**. No UI rewrite or runtime dependency is needed. Use a unique kebab-case `id`, a `name`, `description`, and `schemes` (`null` for unrestricted native schemes, or a list such as `['mailto:']`).
2. Define all four `fields`: `app-name`, `app-url`, `web-url`, `hint`. Each needs `enabled` and a `placeholder`; every enabled field needs concise `help` text, displayed between its label and input. The UI marks enabled fields as optional below the input, so do not repeat that in `help`. Any field can have an optional plain-text `warning`, displayed below the input and optional marker as a yellow hint with an exclamation mark. Set `enabled: false` for inapplicable inputs and omit them from `example` and `patterns`; add `warning` to explain why. A disabled field with a warning stays visible without an optional marker; otherwise it is hidden.
3. Provide `patterns` explaining the field syntax, `guidance` for agents that does not require code execution, and a valid `example` with fictional destinations. Explain platform/permission limits rather than implying universal app support. Preserve Generic as the first/default entry.
4. Run `npm run build:resources`. It regenerates the template sections in the canonical skill, the website's downloadable/displayed skill, and the upload ZIP from the same catalog. For general skill-procedure changes, edit only the text outside the generated template block in `skills/app-hopper/SKILL.md`.
5. Bump the version in **both `package.json` and `.claude-plugin/plugin.json`** whenever published skill content changes, so Claude can detect updates. Keep version metadata in the manifest, not duplicated in the marketplace entry.
6. Run `npm run check` and `npm test`; check the form, disabled fields, example link and mobile launcher in a browser. Add focused tests only for new behavior or validation risks. If an app requires additional URL validation, add that to `site/src/links.js` with a test.
7. Submit a PR including the catalog change and generated resources. `npm run check` fails on missing/stale generated skill artifacts.

An entry follows this shape (expand each field as described above):

```js
{
  id: 'email', name: 'Email', description: 'Compose a message.',
  schemes: ['mailto:'],
  fields: {
    'app-name': { enabled: true, placeholder: 'Email', help: 'Display name for the opening heading.' },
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
