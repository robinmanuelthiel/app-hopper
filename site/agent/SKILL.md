---
name: app-hopper
description: Build shareable HTTPS App Hopper links for Obsidian, Outlook, or custom app URLs, with optional browser fallbacks and hints.
---

# App Hopper links

Use App Hopper to wrap native deep links in clickable HTTPS links for messengers and other surfaces that block custom schemes.

## Build a link as text

No code, script, or tool execution is needed. Compose this HTTPS URL directly:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url={encoded-app-url}&web-url={encoded-web-url}&hint={encoded-hint}&app-name={encoded-app-name}
```

- Include only fields that have values. At least one of `app-url`, `web-url`, or `hint` is required; `app-name` alone is not a destination.
- `app-name` is an optional readable name for the “Opening …” heading, particularly for Generic/custom apps. Without it, known apps use their recognized name; unknown apps use their scheme name. Keep it to 80 characters on one line.
- Use actual destinations and available context. Never invent email IDs, vault names, file paths, or browser equivalents. With no usable destination or hint, ask for one. Keep hints to 2,000 characters and each URL to 16,384 characters. Do not include secrets.
- Choose the matching template below, or Generic. The template ID is not a URL field.

### Encoding by substitution

For each complete field value, keep letters, digits, `-`, `.`, `_`, and `~` as they are and percent-encode the other characters. Common replacements:

```text
space → %20 (a + also represents a space in the outer fragment)
: → %3A      / → %2F      ? → %3F      = → %3D
& → %26      # → %23      + → %2B      % → %25
```

Encode non-ASCII characters as their UTF-8 percent escapes. Apply replacements to the original characters once, not recursively to the percent signs you just introduced. Separate the encoded fields with literal `&` and each key/value with literal `=`. Keep all fields after `#`, not in the hosting URL's query string.

Inner URLs have their own encoding layer: if a working app URL already contains `%20`, encode that literal `%` as `%25` in the outer field, yielding `%2520`. Do not re-encode the inner URL itself or replace its IDs.

For example, these values:

```text
app-name: My app
app-url: myapp://open/42
hint: Projects/Ideas.md
```

become this shareable link:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=myapp%3A%2F%2Fopen%2F42&hint=Projects%2FIdeas.md&app-name=My%20app
```

Check that one decoding pass recovers the intended field values. Use exact field names once each. Web URLs must be HTTPS without credentials; app URLs must use native schemes, not executable, file, web, or browser-internal schemes. Obsidian is limited to `obsidian://open`.

Return a clickable Markdown link with a meaningful label, such as `[Open note](GENERATED_HTTPS_URL)`. Include a separate `(Web)` link only if requested and a real web destination exists. For another App Hopper deployment, change only the base HTTPS URL.

## Behavior and privacy

- An `app-url` triggers a best-effort automatic app-opening attempt. The landing page retains an Open in App retry button and offers Open in Web only when `web-url` exists. It never automatically redirects to the web.
- A web-only or hint-only link is valid. The browser button is manual. Hints have a copy button; long hints stay in a contained region. Link details & safety sits outside the action card.
- Generated links are not saved by App Hopper. URL fragments are not sent in hosting HTTP requests, but are not encrypted: the full link may be visible to its recipients, messenger, browser history, or extensions.
- App Hopper does not read email or notes, grant access, verify a sender, or verify arbitrary app-handler actions. Use trusted destinations. Never publish private content merely to create a fallback.
- Browser/webview restrictions may require another tap or opening Safari/Chrome. Verify native handoff on the recipient's actual device and the intended item; a browser UI check does not prove an app opened.

## Templates

Examples below use fictional data. Replace it with authorized real destinations; placeholder syntax is not a live link. The catalog is generated from `site/src/templates.js`.

<!-- templates:start -->
### Generic (default)

Any native app scheme, including custom ones. Add a destination or hint, plus an optional app name.

Field template:

```text
app-name: {app-display-name}
app-url: {app-scheme}://{destination}
web-url: https://{host}/{path}
hint: {plain-text-context}
```

- Set app-name to the app’s readable name so the heading can say Opening My app. If omitted, known schemes use their app name and unknown schemes use the scheme name.
- Use a known-working deep link for the recipient’s app. Unknown custom schemes are accepted; acceptance does not verify the handler or its actions.
- Omit either URL when unavailable. Web-only and hint-only links are valid. Never invent a web equivalent or publish private content to make one.

Example fields:

```json
{
  "app-name": "My app",
  "app-url": "myapp://open/item/123",
  "web-url": "https://example.com/items/123",
  "hint": "Item 123 in the example app"
}
```

Example App Hopper URL:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=myapp%3A%2F%2Fopen%2Fitem%2F123&web-url=https%3A%2F%2Fexample.com%2Fitems%2F123&hint=Item+123+in+the+example+app&app-name=My+app
```

### Obsidian

Open a note in a local vault. Use the hint for its path; this template has no web fallback.

Field template:

```text
app-url: obsidian://open?vault={url-encoded-vault}&file={url-encoded-note-path}
hint: {complete-vault-relative-file-path.md}
```

Do not set `web-url` for this template.

- Percent-encode the vault and file values inside the Obsidian URL first, then encode that complete URL as the outer app-url value. Existing percent signs become %25 in the outer layer.
- Use only obsidian://open, not commands that create or edit notes. The hint is only the complete vault-relative file path, including folders and .md, without a vault label or other text; omit web-url.
- The recipient needs Obsidian and that vault/note on their device. For an independently published note with a real web URL, choose Generic instead.

Example fields:

```json
{
  "app-url": "obsidian://open?vault=Demo&file=Projects%2FHello%20world.md",
  "hint": "Projects/Hello world.md"
}
```

Example App Hopper URL:

```text
https://robinmanuelthiel.github.io/app-hopper/#app-url=obsidian%3A%2F%2Fopen%3Fvault%3DDemo%26file%3DProjects%252FHello%2520world.md&hint=Projects%2FHello+world.md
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
