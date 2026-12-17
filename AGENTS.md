# App Hopper

- Keep the deployed app static and dependency-free. Deploy only `site/`.
- Preserve the fragment contract: `app-url`, `web-url`, and `hint`; all optional, at least one nonempty. `app-name` is optional display metadata and never counts as a destination. Never move destinations into query parameters or persist generated links.
- Attempt app opening automatically, retain a manual retry, and show the web button only when provided. Never add timer-based web redirection or claim successful app opening without evidence.
- Render untrusted text with `textContent`. Validate destinations before navigation. Generic accepts unknown native app schemes; block executable, file, web, and browser-internal schemes. Keep Obsidian limited to opening notes.
- Do not add analytics, external runtime assets, cookies, storage, or mailbox/vault access.
- Keep comments minimal and explain why. Keep documentation and PR descriptions concise. Do not mention tickets in code comments or documentation.
- Test meaningful behavior and risks, not incidental visual details. Run `npm run check` and `npm test` before pushing; verify browser behavior for UI changes.
- Keep real notes, message IDs, credentials, and private examples out of the public repository.
- Maintain templates in `site/src/templates.js`. Regenerate agent resources with `npm run build:resources`; CI rejects drift. Document new templates and bump the plugin/package version when skill content changes.
- Write agent link-building guidance as plain-text URL templates and percent-encoding rules; do not require JavaScript execution.
- Keep the launch page within the available viewport with action buttons visible. Contain long hints and put technical destinations in the details dialog rather than growing the page.
