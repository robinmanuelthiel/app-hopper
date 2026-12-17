# App Hopper

- Keep the deployed app static and dependency-free. Deploy only `site/`.
- Preserve the fragment contract: `app-url`, `web-url`, and `hint`; all optional, at least one nonempty. Never move destinations into query parameters or persist generated links.
- Attempt app opening automatically, retain a manual retry, and show the web button only when provided. Never add timer-based web redirection or claim successful app opening without evidence.
- Render untrusted text with `textContent`. Validate destinations before navigation. Extend the scheme allowlist deliberately; keep Obsidian limited to opening notes.
- Do not add analytics, external runtime assets, cookies, storage, or mailbox/vault access.
- Keep comments minimal and explain why. Keep documentation and PR descriptions concise. Do not mention tickets in code comments or documentation.
- Test meaningful behavior and risks, not incidental visual details. Run `npm run check` and `npm test` before pushing; verify browser behavior for UI changes.
- Keep real notes, message IDs, credentials, and private examples out of the public repository.
