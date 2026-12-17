export const APP_SCHEMES = Object.freeze({
  'obsidian:': 'Obsidian',
  'ms-outlook:': 'Outlook',
  'message:': 'Apple Mail',
  'mailto:': 'Email',
  'notion:': 'Notion',
  'applenotes:': 'Apple Notes',
});

const FIELDS = ['app-url', 'web-url', 'hint', 'app-name'];
const DESTINATIONS = ['app-url', 'web-url', 'hint'];
const MAX_URL = 16384;
const MAX_HINT = 2000;
const MAX_FRAGMENT = 120000;
const BLOCKED_SCHEMES = new Set([
  'https:', 'http:', 'javascript:', 'data:', 'vbscript:', 'file:', 'filesystem:',
  'blob:', 'about:', 'chrome:', 'chrome-extension:', 'chrome-untrusted:', 'edge:',
  'devtools:', 'resource:', 'view-source:', 'content:', 'ftp:', 'ftps:', 'ws:', 'wss:',
  'shell:', 'powershell:', 'ms-msdt:',
]);

function validateUrl(value, field) {
  if (value.length > MAX_URL) throw new Error(`${field} is too long.`);
  if (/[\s\u0000-\u001f\u007f]/u.test(value)) {
    throw new Error(`${field} must use URL-encoded spaces and contain no control characters.`);
  }
  let url;
  try { url = new URL(value); }
  catch { throw new Error(`${field} must be a complete URL, including its scheme.`); }

  if (field === 'web-url') {
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
      throw new Error('Web URL must be an HTTPS address without embedded credentials.');
    }
  } else {
    if (BLOCKED_SCHEMES.has(url.protocol)) {
      throw new Error('Use a native app scheme here, not a web, executable, file, or browser-internal URL. Put HTTPS links in Web URL.');
    }
    // Shared Obsidian links should open notes, not create, modify, or remove them.
    if (url.protocol === 'obsidian:' && (url.hostname !== 'open' || !['', '/'].includes(url.pathname))) {
      throw new Error('Obsidian links must use obsidian://open.');
    }
  }
  return url.href;
}

export function validateLink(input) {
  const link = Object.fromEntries(FIELDS.map(key => [key, String(input[key] ?? '').trim()]));
  if (!DESTINATIONS.some(key => link[key])) throw new Error('Add an app URL, a web URL, or a hint.');
  for (const key of ['app-url', 'web-url']) {
    if (link[key]) link[key] = validateUrl(link[key], key);
  }
  if (link['app-name'].length > 80 || /[\u0000-\u001f\u007f]/u.test(link['app-name'])) {
    throw new Error('Keep the app name to 80 characters on one line.');
  }
  if (link.hint.length > MAX_HINT) throw new Error('Keep the hint under 2,000 characters.');
  return link;
}

export function createLink(base, input) {
  const link = validateLink(input);
  const url = new URL(base);
  url.search = '';
  url.hash = new URLSearchParams(FIELDS.filter(key => link[key]).map(key => [key, link[key]])).toString();
  if (url.hash.length > MAX_FRAGMENT) throw new Error('This link is too long. Shorten its fields.');
  return url.href;
}

export function parseLink(hash) {
  const fragment = hash.replace(/^#/, '');
  if (!fragment) return null;
  if (fragment.length > MAX_FRAGMENT) throw new Error('This link is too long.');
  const params = new URLSearchParams(fragment);
  for (const key of params.keys()) {
    if (!FIELDS.includes(key)) throw new Error('This link contains an unknown field.');
    if (params.getAll(key).length !== 1) throw new Error('This link contains a repeated field.');
  }
  return validateLink(Object.fromEntries(params));
}

export function appName(value, name = '') {
  if (name) return name;
  const scheme = new URL(value).protocol;
  return APP_SCHEMES[scheme] ?? scheme.slice(0, -1);
}
