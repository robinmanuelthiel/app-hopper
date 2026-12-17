# App Hopper 🦗

**One link. To the app or the web.**

You or your AI agent can share one link to an email, task, or file. App Hopper tries to open the item in its app first. When a web link is included, choose **Open in Web** to open the same item in your browser.

[Open App Hopper](https://hopinto.app/) · Hosted on GitHub Pages.

## Link format

Put `app-url`, `web-url`, `hint`, and optionally `app-name` after `#`. Percent-encode each value and join the fields with `&`. Include at least one app URL, HTTPS web URL, or hint.

## Run locally

Requires Node.js 22+ and Python 3. No dependencies to install.

```sh
npm run check
npm test
npm run serve
```

Open http://127.0.0.1:4173.

**Privacy:** App Hopper doesn’t track you or store your links; the URL fragment isn’t sent to the hosting server.
