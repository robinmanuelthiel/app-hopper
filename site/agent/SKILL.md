---
name: app-hopper
description: Build shareable HTTPS App Hopper links for Obsidian, Outlook, or custom app URLs, with optional browser fallbacks and hints.
---

# App Hopper links

Use App Hopper to wrap native deep links in clickable HTTPS links for messengers and other surfaces that block custom schemes.

## Build a link

1. Obtain the actual app destination, an existing HTTPS web destination if available, and optional plain-text context. Do not invent message IDs, vault names, note paths, permissions, or browser equivalents. Omit any unavailable field; ask only if no usable destination or hint remains.
2. Choose the matching template below, or Generic for another app. Templates guide creation only; do not add a template ID to the link.
3. Set at least one nonempty field: `app-url`, `web-url`, or `hint`. Keep hints to 2,000 characters and each URL to 16,384 characters. Never include credentials, access tokens, or other secrets.
4. Build the fragment with `URLSearchParams` or equivalent form encoding. Encode inner URL values first, then the complete inner URL once as the outer field value. Preserve already-encoded deep links. Keep destinations after `#`, never in the hosting URL's query string.

```js
const base = 'https://robinmanuelthiel.github.io/app-hopper/';
const fields = {
  'app-url': 'obsidian://open?vault=Demo&file=Projects%2FHello%20world',
  hint: 'Demo → Projects/Hello world',
};
const params = new URLSearchParams(
  Object.entries(fields).filter(([, value]) => value?.trim()),
);
const link = `${base}#${params.toString()}`;
```

5. Verify that decoding the fragment once recovers the intended fields, that `web-url` is HTTPS without embedded credentials, and that no duplicate or unknown keys were added. Generic accepts custom native schemes, but App Hopper blocks executable, file, web, and browser-internal URLs in `app-url`. Obsidian is limited to `obsidian://open`.
6. Return a clickable Markdown link with a meaningful label, such as `[Open note](GENERATED_HTTPS_URL)`. If the user also wants a separate `(Web)` link, use the verified web URL. Do not add a Web link when no real web view exists. With another deployment, substitute only the base HTTPS URL.

## Behavior and privacy

- An `app-url` triggers a best-effort automatic app-opening attempt. The landing page retains an Open in App retry button and offers Open in Web only when `web-url` exists. It never automatically redirects to the web.
- A web-only or hint-only link is valid. The browser button is manual. Long hints remain readable in a contained region; technical destinations are under Link details & safety.
- Generated links are not saved by App Hopper. URL fragments are not sent in hosting HTTP requests, but are not encrypted: the full link may be visible to its recipients, messenger, browser history, or extensions.
- App Hopper does not read email or notes, grant access, verify a sender, or verify arbitrary app-handler actions. Use trusted destinations. Never publish private content merely to create a fallback.
- Browser/webview restrictions may require another tap or opening Safari/Chrome. Verify native handoff on the recipient's actual device and the intended item; a browser UI check does not prove an app opened.

## Templates

Examples below use fictional data. Replace it with authorized real destinations; placeholder syntax is not a live link. The catalog is generated from `site/src/templates.js`.

<!-- templates:start -->
### Generic (default)

Any native app scheme, including custom ones. Add any combination; one field is all it takes.

Field template:

```text
app-url: {app-scheme}://{destination}
web-url: https://{host}/{path}
hint: {plain-text-context}
```

- Use a known-working deep link for the recipient’s app. Unknown custom schemes are accepted; acceptance does not verify the handler or its actions.
- Omit either URL when unavailable. Web-only and hint-only links are valid. Never invent a web equivalent or publish private content to make one.

Example fields:

```json
{
  "app-url": "myapp://open/item/123",
  "web-url": "https://example.com/items/123",
  "hint": "Item 123 in the example app"
}
```

Example App Hopper URL:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=myapp%3A%2F%2Fopen%2Fitem%2F123&web-url=https%3A%2F%2Fexample.com%2Fitems%2F123&hint=Item+123+in+the+example+app
```

### Obsidian

Open a note in a local vault. Use the hint for its path; this template has no web fallback.

Field template:

```text
app-url: obsidian://open?vault={url-encoded-vault}&file={url-encoded-note-path}
hint: {vault} → {vault-relative-note-path}
```

Do not set `web-url` for this template.

- Build the inner vault and file query with URLSearchParams or encode each value with encodeURIComponent, then encode that complete deep link into App Hopper’s outer fragment.
- Use only obsidian://open, not commands that create or edit notes. Include the vault name and vault-relative path in the hint; omit web-url.
- The recipient needs Obsidian and that vault/note on their device. For an independently published note with a real web URL, choose Generic instead.

Example fields:

```json
{
  "app-url": "obsidian://open?vault=Demo&file=Projects%2FHello%20world",
  "hint": "Demo → Projects/Hello world"
}
```

Example App Hopper URL:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=obsidian%3A%2F%2Fopen%3Fvault%3DDemo%26file%3DProjects%252FHello%2520world&hint=Demo+%E2%86%92+Projects%2FHello+world
```

### Outlook

Open an email in Outlook, with its existing browser link as an optional fallback.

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
https://robinmanuelthiel.github.io/app-hopper/#app-url=ms-outlook%3A%2F%2Femails%2Fmessage%2Fopen%3FrestID%3DEXAMPLE_MESSAGE_ID&web-url=https%3A%2F%2Foutlook.office.com%2Fmail%2Fdeeplink%2Fread%2FEXAMPLE_MESSAGE_ID&hint=Example+email+%C2%B7+open+with+the+right+Outlook+account
```
<!-- templates:end -->
