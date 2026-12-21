<p align="center"><img src="site/assets/grasshopper.svg" alt="App Hopper logo" width="72"></p>

# App Hopper 🦗

**One link. To the app or the web.**

Have Outlook on one computer but not another? You or your agent can combine the app and web links for the same email into one HTTPS link. App Hopper tries the app first. If it doesn’t open, choose **Open in Web** to read the message in your browser. The web option appears only when a web link is included.

**[Open App Hopper](https://hopinto.app/)**

## How it works

The landing page is a link generator:

- `app-url`: a general app deep link. App Hopper tries the selected app link automatically and keeps an **Open in App** retry button available.
- `app-url-<platform>`: optional, complete native links to the same item, added under **App links by platform**. Use `windows`, `macos`, `linux`, `chromeos`, `ios`, `ipados`, or `android`. Only an exact OS match overrides the general app link. Use the [platform detection notes](docs/platform-links.md) to understand what the browser can report.
- `web-url`: an HTTPS destination. If the link contains any app URLs, **Open in Web** is a manual choice, including when none match the device. If the link contains only a web destination (and optionally a hint), it opens directly.
- `hint`: optional plain text, such as a note path or instructions, with a copy button when the link page is shown. Web-only links skip that page. No Markdown or HTML is interpreted.
- `app-name`: an optional readable name for the opening heading, especially for custom apps. Known app names are recognized when omitted. Maximum 80 characters, on one line.

Include at least one app URL, a web URL, or a hint. An app name alone is not a destination. Links are constructed and resolved entirely from the URL fragment; nothing needs to be registered or saved.

Construct links as text. No code execution is required. Append `#` to the base URL, then join the nonempty `key=encoded-value` fields with `&`:

```text
https://hopinto.app/#app-url=myapp%3A%2F%2Fopen%2F42&hint=Projects%2FIdeas.md&app-name=My%20app
```

Percent-encode each complete value once: `:` → `%3A`, `/` → `%2F`, `?` → `%3F`, `=` → `%3D`, `&` → `%26`, `#` → `%23`, `+` → `%2B`, `%` → `%25`, and spaces → `%20` (or `+` in the outer fragment). Leave letters, digits, `-._~` unchanged. UTF-8 percent-encode other characters. Existing inner URL escapes need an outer layer: an inner `%20` becomes `%2520` when wrapped. Do not put destinations before `#`. See the [skill](skills/app-hopper/SKILL.md) for complete plain-text examples for each template.

The header’s GitHub mark is from [Primer Octicons](https://github.com/primer/octicons), under its [MIT license](site/assets/octicons-LICENSE.txt).

## Add a template

1. Follow an existing entry in [`site/src/templates.js`](site/src/templates.js). Add field settings, URL patterns, source references, and a fictional example.
2. Add scheme validation in [`site/src/links.js`](site/src/links.js) where needed. Pair native and web links to the same item.
3. Run `npm run build:resources`. If the published skill changes, bump the version in `package.json` and `.claude-plugin/plugin.json`.
4. Run `npm run check` and `npm test`, then try the template in a browser.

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

## Privacy

App Hopper doesn’t track you or store your links; the URL fragment isn’t sent to the hosting server.
