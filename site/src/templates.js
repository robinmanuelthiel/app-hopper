import { validateLink } from './links.js';

export const TEMPLATES = [
  {
    id: 'generic',
    name: 'Generic',
    description: 'Any native app scheme, including custom ones. Add a destination or hint, plus an optional app name.',
    schemes: null,
    fields: {
      'app-name': { enabled: true, placeholder: 'My app', help: 'The name shown in the opening heading. Optional; known apps are recognized automatically.' },
      'app-url': { enabled: true, placeholder: 'myapp://open/item/123', help: 'A complete app link. Custom schemes are welcome; executable, file, and browser URLs are blocked.' },
      'web-url': { enabled: true, placeholder: 'https://example.com/items/123', help: 'An optional HTTPS fallback. Only shown when you provide one.' },
      hint: { enabled: true, placeholder: 'Path or context', help: 'Optional context if the link cannot be opened, such as a note path or item name.' },
    },
    patterns: {
      'app-name': '{app-display-name}',
      'app-url': '{app-scheme}://{destination}',
      'web-url': 'https://{host}/{path}',
      hint: '{plain-text-context}',
    },
    guidance: [
      'Set app-name to the app’s readable name so the heading can say Opening My app. If omitted, known schemes use their app name and unknown schemes use the scheme name.',
      'Use a known-working deep link for the recipient’s app. Unknown custom schemes are accepted; acceptance does not verify the handler or its actions.',
      'Omit either URL when unavailable. Web-only and hint-only links are valid. Never invent a web equivalent or publish private content to make one.',
    ],
    example: { 'app-name': 'My app', 'app-url': 'myapp://open/item/123', 'web-url': 'https://example.com/items/123', hint: 'Item 123 in the example app' },
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    notice: 'Web URL is hidden: local Obsidian notes have no web view. App Hopper never publishes your notes.',
    description: 'Open a note in a local vault. Use the hint for its path; this template has no web fallback.',
    schemes: ['obsidian:'],
    fields: {
      'app-name': { enabled: true, placeholder: 'Obsidian', help: 'Optional. Obsidian is recognized automatically.' },
      'app-url': { enabled: true, placeholder: 'obsidian://open?vault=Demo&file=Projects%2FHello%20world.md', help: 'Use obsidian://open with the vault name and vault-relative note path, URL-encoded.' },
      'web-url': { enabled: false, placeholder: 'Not used for local Obsidian notes' },
      hint: { enabled: true, placeholder: 'Projects/Hello world.md', help: 'Only the complete vault-relative file path, including folders and .md. No extra words or vault label.' },
    },
    patterns: {
      'app-url': 'obsidian://open?vault={url-encoded-vault}&file={url-encoded-note-path}',
      hint: '{complete-vault-relative-file-path.md}',
    },
    guidance: [
      'Percent-encode the vault and file values inside the Obsidian URL first, then encode that complete URL as the outer app-url value. Existing percent signs become %25 in the outer layer.',
      'Use only obsidian://open, not commands that create or edit notes. The hint is only the complete vault-relative file path, including folders and .md, without a vault label or other text; omit web-url.',
      'The recipient needs Obsidian and that vault/note on their device. For an independently published note with a real web URL, choose Generic instead.',
    ],
    example: { 'app-url': 'obsidian://open?vault=Demo&file=Projects%2FHello%20world.md', hint: 'Projects/Hello world.md' },
  },
  {
    id: 'outlook',
    name: 'Outlook',
    notice: 'Opening a specific email depends on the device and Outlook account. Use a known-working message link.',
    description: 'Open an email in Outlook, with its existing browser link as an optional fallback.',
    schemes: ['ms-outlook:'],
    fields: {
      'app-name': { enabled: true, placeholder: 'Outlook', help: 'Optional. Outlook is recognized automatically.' },
      'app-url': { enabled: true, placeholder: 'ms-outlook://emails/message/open?restID=EXAMPLE_MESSAGE_ID', help: 'Use a known-working Outlook message deep link. Exact-message support varies by device and account.' },
      'web-url': { enabled: true, placeholder: 'https://outlook.office.com/mail/deeplink/read/EXAMPLE_MESSAGE_ID', help: 'Paste the email’s actual Outlook web link; do not guess or convert message IDs.' },
      hint: { enabled: true, placeholder: 'Example email · open with the right Outlook account', help: 'A subject or account hint helps if the message cannot be opened on this device.' },
    },
    patterns: {
      'app-url': 'ms-outlook://emails/message/open?restID={url-encoded-rest-id}',
      'web-url': '{existing-https-email-web-link}',
      hint: '{email-subject-or-account-context}',
    },
    guidance: [
      'Use the real message deep link and the email’s existing HTTPS webLink when available. Treat the example ID as fictional; do not guess identifiers, silently translate ID formats, or use a mailbox homepage as an exact-message link.',
      'Percent-encode the restID query value before encoding the complete app URL into the outer fragment. Preserve an already-encoded working app URL rather than encoding its ID twice.',
      'Exact-message opening is platform/account dependent and needs real-device verification. If no working app URL is available, generate a web-only link instead of claiming native email support.',
    ],
    example: { 'app-url': 'ms-outlook://emails/message/open?restID=EXAMPLE_MESSAGE_ID', 'web-url': 'https://outlook.office.com/mail/deeplink/read/EXAMPLE_MESSAGE_ID', hint: 'Example email · open with the right Outlook account' },
  },
];

export function getTemplate(id) {
  const template = TEMPLATES.find(item => item.id === id);
  if (!template) throw new Error('Unknown template.');
  return template;
}

export function templateInput(id, input) {
  const template = getTemplate(id);
  for (const [key, field] of Object.entries(template.fields)) {
    if (!field.enabled && String(input[key] ?? '').trim()) {
      throw new Error(`${template.name} does not use ${key}.`);
    }
  }
  const link = validateLink(input);
  if (link['app-url'] && template.schemes && !template.schemes.includes(new URL(link['app-url']).protocol)) {
    throw new Error(`Use a ${template.name} app URL or choose Generic for another app.`);
  }
  return link;
}
