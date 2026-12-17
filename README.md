# App Hopper 🦗

**One link. Into your app.**

A tiny, static deep-link bridge with a local URL generator. Turn an app URL into an ordinary HTTPS link you can share in a messenger, with an optional browser fallback and a helpful hint.

**[Open App Hopper](https://robinmanuelthiel.github.io/app-hopper/)**

## How it works

The landing page is a generator with three fields:

- `app-url`: an app's complete deep link. App Hopper tries opening it automatically and keeps an **Open in App** retry button available.
- `web-url`: an optional HTTPS fallback. When supplied, an **Open in Web** button appears. It never redirects to the web automatically.
- `hint`: optional plain text, such as a note path or instructions. No Markdown or HTML is interpreted.

All fields are optional, but at least one must be nonempty. A hint-only link works too. Links are constructed and resolved entirely from the URL fragment; nothing needs to be registered or saved.

Example, using fictional data:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=obsidian%3A%2F%2Fopen%3Fvault%3DDemo%26file%3DIdeas&hint=Open+Ideas+in+the+Demo+vault
```

Programmatically, use the exact field names and encode them with `URLSearchParams`:

```js
const fields = new URLSearchParams({
  'app-url': 'obsidian://open?vault=Demo&file=Ideas',
  hint: 'Open Ideas in the Demo vault',
});
const link = `https://robinmanuelthiel.github.io/app-hopper/#${fields}`;
```

Do not put destinations in query parameters before `#`.

## Supported schemes

Obsidian (`obsidian://open` only), Outlook (`ms-outlook:`), Apple Mail (`message:`), email composition (`mailto:`), Notion (`notion:`), and Apple Notes (`applenotes:`). Add future schemes in `site/src/links.js`, with any app-specific validation and tests.

These are allowed schemes, not a guarantee that every app, OS, or URL format supports a particular operation. Supply a deep link that works on the recipient's device. In particular, opening an exact Outlook message is platform/account dependent, and Apple Mail message links are primarily a macOS feature. App Hopper cannot grant access to a mailbox, vault, or private page.

## Browser limitations

Automatic opening is best-effort. Browsers and messenger webviews may require a tap on **Open in App**, a confirmation prompt, or opening the page in Safari/Chrome. An unavailable app may produce a browser error. There is no reliable general-purpose app-installation detection, so App Hopper does not use a timer to redirect to the web or claim that an app opened successfully.

Obsidian has no automatic web equivalent: provide a hint unless the note already has a web-accessible version. App Hopper never publishes note contents.

## Privacy

- No backend, database, analytics, cookies, local storage, external fonts, or third-party JavaScript.
- Destinations and hints live after `#`. Browsers do not include the fragment in HTTP requests to the hosting server. Ordinary hosting logs therefore do not receive those fields.
- This is not encryption. Anyone with the complete link can read it. Your browser history, extensions, and the messenger carrying the link may retain or inspect it. Do not include passwords, tokens, or other secrets.
- GitHub Pages still receives connection metadata such as your IP address when serving the static files. Your device contacts the destination when opening it.
- A no-referrer policy prevents sending the page address as a referrer. The content security policy blocks network requests from JavaScript and external resources.
- URLs are validated before launch, app schemes are allowlisted, web fallbacks require HTTPS without embedded credentials, and hints are rendered as plain text. Still, only open links from senders you trust: allowed apps can perform actions, and web destinations may be malicious.

## Run locally

Node.js 22+ is used only for development checks. The deployed app needs no Node.js or build process.

```sh
npm run check
npm test
npm run serve
```

Open `http://127.0.0.1:4173`. There are no packages to install. The web app is the `site/` directory; the rest is not deployed.

## Deploy

Enable **Settings → Pages → Source → GitHub Actions**. Push to `main` to run the dependency-free tests and deploy `site/`. Pull requests run checks without deployment. Action versions are pinned to commit SHAs.

The same directory can be served by any static HTTPS host. GitHub Pages supports a custom domain without changing the link format. A domain has to be purchased/configured separately; none is required for the default Pages address.

The simple grasshopper logo is an editable SVG at `site/assets/grasshopper.svg`.
