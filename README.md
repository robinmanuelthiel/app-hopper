# App Hopper 🦗

**One link. To the app or the web.**

Have Outlook on one computer but not another? You or your agent can combine the app and web links for the same email into one HTTPS link. App Hopper tries the app first. If it doesn’t open, choose **Open in Web** to read the message in your browser. The web option appears only when a web link is included.

**[Open App Hopper](https://hopinto.app/)**

**[Teach your agent](https://hopinto.app/teach/)** · [Agent skill](skills/app-hopper/SKILL.md)

Public example format evidence:
- [Wikipedia iOS handler](https://github.com/wikimedia/wikipedia-ios/blob/08b40ef031ee98a1367ab1058a7790057622ebeb/WikipediaUnitTests/Code/NSUserActivity%2BWMFExtensionsTest.m#L21-L25) pairs `wikipedia:` with the same article URL.
- [Apple Podcasts vendor client](https://podcasts.apple.com/assets/index~28gBGKMGJZ.js) uses `podcasts:` on macOS 10.15+; iOS uses a different scheme.
- [Telegram public username links](https://core.telegram.org/api/links#public-username-links) document `tg://resolve?domain=…`; the [public channel preview](https://t.me/s/telegram) publishes that same native link.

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

The header’s GitHub mark is from [Primer Octicons](https://github.com/primer/octicons), under its [MIT license](site/assets/octicons-LICENSE.txt).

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

App Hopper runs on GitHub Pages.

The simple grasshopper logo is an editable SVG at `site/assets/grasshopper.svg`.

**Privacy:** App Hopper doesn’t track you or store your links; the URL fragment isn’t sent to the hosting server.
