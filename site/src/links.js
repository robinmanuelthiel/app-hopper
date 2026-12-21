export const APP_SCHEMES = Object.freeze({
  'obsidian:': 'Obsidian',
  'ms-outlook:': 'Outlook',
  'message:': 'Apple Mail',
  'mailto:': 'Email',
  'notion:': 'Notion',
  'applenotes:': 'Apple Notes',
  'todoist:': 'Todoist',
  'spotify:': 'Spotify',
  'figma:': 'Figma',
  'miroapp:': 'Miro',
  'ms-word:': 'Word',
  'ms-excel:': 'Excel',
  'ms-powerpoint:': 'PowerPoint',
  'msteams:': 'Microsoft Teams',
  'vscode:': 'VS Code',
  'vscode-insiders:': 'VS Code Insiders',
  'zoommtg:': 'Zoom',
  'zoomus:': 'Zoom',
  'maps:': 'Apple Maps',
  'comgooglemaps:': 'Google Maps',
  'google.streetview:': 'Google Maps',
});

export const APP_TARGETS = Object.freeze({
  windows: 'Windows', macos: 'macOS', linux: 'Linux', chromeos: 'ChromeOS',
  ios: 'iOS', ipados: 'iPadOS', android: 'Android',
});
export const PLATFORM_FIELDS = Object.freeze(Object.keys(APP_TARGETS).map(target => `app-url-${target}`));
const APP_FIELDS = ['app-url', ...PLATFORM_FIELDS];
const BASE_FIELDS = ['app-url', 'web-url', 'hint', 'app-name'];
const FIELDS = [...BASE_FIELDS, ...PLATFORM_FIELDS];
const MAX_URL = 16384;
const MAX_HINT = 2000;
const MAX_FRAGMENT = 120000;
const BLOCKED_SCHEMES = new Set([
  'https:', 'http:', 'javascript:', 'data:', 'vbscript:', 'file:', 'filesystem:',
  'blob:', 'about:', 'chrome:', 'chrome-extension:', 'chrome-untrusted:', 'edge:',
  'devtools:', 'resource:', 'view-source:', 'content:', 'ftp:', 'ftps:', 'ws:', 'wss:',
  'shell:', 'powershell:', 'ms-msdt:',
]);

function requireShape(condition, message) {
  if (!condition) throw new Error(message);
}

function authority(url, host) {
  return url.hostname === host && !url.username && !url.password && !url.port;
}

function queryOnly(url, allowed, required = []) {
  const keys = [...url.searchParams.keys()];
  return keys.every(key => allowed.includes(key) && url.searchParams.getAll(key).length === 1
    && url.searchParams.get(key).trim() && !/[\u0000-\u001f\u007f]/u.test(url.searchParams.get(key)))
    && required.every(key => keys.includes(key));
}

function segment(value) {
  try { return decodeURIComponent(value); }
  catch { return ''; }
}

function itemSegment(value) {
  return !!value && !/[\s/\\?#\u0000-\u001f\u007f]/u.test(segment(value)) && !!segment(value);
}

function namedSegment(value) {
  return !!segment(value).trim() && !/[/\\?#\u0000-\u001f\u007f]/u.test(segment(value));
}

function chatContext(value) {
  if (!value) return true;
  try {
    const context = JSON.parse(value);
    return context && typeof context === 'object' && !Array.isArray(context)
      && Object.keys(context).length === 1 && context.contextType === 'chat';
  } catch { return false; }
}

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE_ID = /^(?:[0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

export function coordinateKey(value) {
  const parts = value?.split(',') ?? [];
  const number = /^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;
  if (parts.length !== 2 || !parts.every(part => number.test(part))) return null;
  const [lat, lon] = parts.map(Number);
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? `${lat},${lon}` : null;
}

export function streetViewLocation(url) {
  return coordinateKey(url.protocol === 'comgooglemaps:' ? url.searchParams.get('center') : url.pathname.slice('cbll='.length));
}

// The fragment has no template ID, so known schemes need the same checks at launch.
function validateNative(url, value) {
  switch (url.protocol) {
    case 'obsidian:':
      requireShape(authority(url, 'open') && ['', '/'].includes(url.pathname), 'Obsidian links must use obsidian://open.');
      requireShape(![...url.searchParams.keys()].some(key => /^(?:append|prepend|content|overwrite|new|command)$/i.test(key)), 'Obsidian links may only open existing notes.');
      break;
    case 'notion:': {
      const parts = url.pathname.split('/').filter(Boolean);
      const canonical = authority(url, 'app.notion.com') && /^\/p\/[^/]+\/?$/.test(url.pathname)
        && PAGE_ID.test(segment(parts[1]));
      const legacy = ['notion.so', 'www.notion.so'].some(host => authority(url, host))
        && parts.length >= 1 && parts.length <= 2 && (PAGE_ID.test(segment(parts.at(-1)).slice(-32)) || PAGE_ID.test(segment(parts.at(-1)).slice(-36)))
        && parts.every(namedSegment) && !['help', 'product', 'templates', 'blog'].includes(parts[0]);
      requireShape(canonical || legacy, 'Notion needs an actual copied workspace page link, not a published site, help, Mail, or Calendar URL.');
      break;
    }
    case 'todoist:':
      requireShape(authority(url, 'task') && ['', '/'].includes(url.pathname) && !url.hash
        && queryOnly(url, ['id'], ['id']) && !/\s/u.test(url.searchParams.get('id')), 'Todoist supports only todoist://task?id={current-task-id}, with one nonempty string ID.');
      break;
    case 'spotify:':
      requireShape(/^spotify:(?:track|album|artist|playlist|show|episode):[A-Za-z0-9]+$/.test(value), 'Spotify needs a track, album, artist, playlist, show, or episode URI with a base62 ID.');
      break;
    case 'figma:':
      requireShape(authority(url, 'file') && /^\/[^/]+$/.test(url.pathname) && itemSegment(url.pathname.slice(1))
        && !url.hash && queryOnly(url, ['node-id']), 'Figma needs figma://file/{file-key}, with only an existing node-id when supplied.');
      break;
    case 'miroapp:': {
      const board = url.pathname.match(/^\/app\/board\/([^/]+)\/?$/);
      requireShape(authority(url, 'miro.com') && board && itemSegment(board[1]), 'Miro needs miroapp://miro.com/app/board/{board-id}/ copied from an actual board link.');
      break;
    }
    case 'ms-word:':
    case 'ms-excel:':
    case 'ms-powerpoint:': {
      const match = value.match(/^ms-(?:word|excel|powerpoint):ofv\|u\|(https:\/\/.+)$/);
      requireShape(match && !/\||%(?:25)*7c/i.test(match[1]), 'Office supports only view links: ms-word/ms-excel/ms-powerpoint:ofv|u|{direct-https-file-url}, without extra pipe arguments.');
      let document;
      try { document = new URL(match[1]); } catch { /* Rejected below. */ }
      requireShape(document?.protocol === 'https:' && document.hostname && !document.username && !document.password,
        'Office requires a direct HTTPS document URL without credentials, not a nested launcher.');
      requireShape(!/(?:^|\/)Doc\.aspx$/i.test(document.pathname) && !/^\/:[a-z]:\//i.test(document.pathname)
        && !/(?:^|\.)officeapps\.live\.com$/i.test(document.hostname), 'Office needs the canonical/direct file URL, not a viewer or sharing redirect. Use the item webUrl as the web fallback.');
      break;
    }
    case 'msteams:': {
      const channel = url.pathname.match(/^\/l\/channel\/([^/]+)\/([^/]+)\/?$/);
      const message = url.pathname.match(/^\/l\/message\/([^/]+)\/([^/]+)\/?$/);
      const chat = url.pathname.match(/^\/l\/chat\/([^/]+)\/conversations\/?$/);
      const route = channel || message || chat;
      const allowed = channel ? ['groupId', 'tenantId', 'ngc', 'allowXTenantAccess'] : message
        ? ['tenantId', 'groupId', 'parentMessageId', 'teamName', 'channelName', 'createdTime', 'context'] : ['tenantId'];
      requireShape(authority(url, 'teams.microsoft.com') && !url.hash && route && route.slice(1).every(namedSegment)
        && (!chat || segment(chat[1]) !== '0')
        && queryOnly(url, allowed, channel ? ['groupId', 'tenantId'] : [])
        && ['ngc', 'allowXTenantAccess'].every(key => !url.searchParams.has(key) || ['true', 'false'].includes(url.searchParams.get(key)))
        && (!message || chatContext(url.searchParams.get('context')))
        && ['groupId', 'tenantId'].every(key => !url.searchParams.has(key) || GUID.test(url.searchParams.get(key))),
      'Teams supports copied channel, message, or existing-chat navigation links only, not calls, scheduling, installs, new chats, or prefilled actions.');
      break;
    }
    case 'vscode:':
    case 'vscode-insiders:': {
      const path = segment(url.pathname);
      const withoutPosition = path.replace(/:[1-9][0-9]*(?::[1-9][0-9]*)?$/, '');
      const local = withoutPosition.replace(/^\/[a-z]:\//i, '/');
      requireShape(authority(url, 'file') && !url.search && !url.hash && path.startsWith('/') && local.length > 1
        && !local.startsWith('//') && !/[:\\\u0000-\u001f\u007f]/u.test(local),
      'VS Code supports only vscode://file/{absolute-path} (or vscode-insiders), with positive line/column numbers and no commands, query, or fragment.');
      break;
    }
    case 'zoommtg:':
    case 'zoomus:':
      requireShape(authority(url, 'zoom.us') && url.pathname === '/join' && !url.hash
        && queryOnly(url, ['action', 'confno', 'pwd'], url.protocol === 'zoommtg:' ? ['action', 'confno'] : ['confno'])
        && (!url.searchParams.has('action') || url.searchParams.get('action') === 'join')
        && /^[0-9]+$/.test(url.searchParams.get('confno')),
      'Zoom supports only legacy meeting join URLs, plus pwd from an already-working authorized native URI.');
      break;
    case 'maps:':
      requireShape(value.startsWith('maps://?') && !url.host && !url.pathname && !url.hash
        && queryOnly(url, ['ll', 'q'], ['ll']) && coordinateKey(url.searchParams.get('ll')) !== null,
      'Apple Maps supports a hostless coordinate pin: maps://?ll={latitude},{longitude}&q={label}, not directions or other actions.');
      break;
    case 'comgooglemaps:':
      requireShape(value.startsWith('comgooglemaps://?') && !url.host && !url.pathname && !url.hash
        && queryOnly(url, ['center', 'mapmode'], ['center', 'mapmode']) && url.searchParams.get('mapmode') === 'streetview'
        && streetViewLocation(url) !== null,
      'Google Maps on iOS supports only comgooglemaps://?center={latitude},{longitude}&mapmode=streetview in this template.');
      break;
    case 'google.streetview:':
      requireShape(value.startsWith('google.streetview:cbll=') && !url.search && !url.hash && streetViewLocation(url) !== null,
      'Google Maps on Android supports only google.streetview:cbll={latitude},{longitude} in this template.');
      break;
  }
}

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
    if (keyIsPlatform(field) && !/[^/:?#]/u.test(value.slice(url.protocol.length))) {
      throw new Error('Use the complete app link to the item, not just the scheme.');
    }
    validateNative(url, value);
  }
  return url.href;
}

function keyIsPlatform(field) {
  return field.startsWith('app-url-');
}

export function validateLink(input) {
  const link = Object.fromEntries(BASE_FIELDS.map(key => [key, String(input[key] ?? '').trim()]));
  for (const key of PLATFORM_FIELDS) {
    const value = String(input[key] ?? '').trim();
    if (value) link[key] = value;
  }
  if (!hasAppUrl(link) && !link['web-url'] && !link.hint) throw new Error('Add an app URL, a web URL, or a hint.');
  for (const key of [...APP_FIELDS, 'web-url']) {
    if (!link[key]) continue;
    try { link[key] = validateUrl(link[key], key); }
    catch (error) {
      const platform = keyIsPlatform(key) && APP_TARGETS[key.slice('app-url-'.length)];
      if (platform) throw new Error(`${platform}: ${error.message}`);
      throw error;
    }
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

export function hasAppUrl(link) {
  return APP_FIELDS.some(key => !!link[key]);
}

export function detectPlatform({ userAgent = '', platform = '', maxTouchPoints = 0, userAgentData } = {}) {
  const hint = userAgentData?.platform?.trim().toLowerCase().replace(/ /g, '') ?? '';
  if (/\bWindows Phone\b/i.test(userAgent)) return '';
  if (/\biPad\b/i.test(userAgent) || /^iPad$/i.test(platform)) return 'ipados';
  if (/\b(?:iPhone|iPod)\b/i.test(userAgent) || /^(?:iPhone|iPod)$/i.test(platform)) return 'ios';
  if (hint === 'ipados' || hint === 'android' || hint === 'chromeos') return hint;
  if (/\bAndroid\b/i.test(userAgent)) return 'android';
  if (/\bCrOS\b/i.test(userAgent)) return 'chromeos';
  // Safari on iPad can report a Mac user agent; touch alone is not a platform signal.
  if (/\bMacintosh\b/i.test(userAgent) && /^Mac/i.test(platform) && maxTouchPoints > 1) return 'ipados';
  if (hint === 'ios') return 'ios';
  if (userAgentData?.mobile || /\b(?:Mobile|Tablet)\b/i.test(userAgent)) return '';
  const reported = /\bWindows NT\b/i.test(userAgent) ? 'windows'
    : /\bMacintosh\b/i.test(userAgent) ? 'macos'
    : /\bLinux\b/i.test(userAgent) ? 'linux' : '';
  if (Object.hasOwn(APP_TARGETS, hint)) return !reported || hint === reported ? hint : '';
  return reported;
}

export function selectAppUrl(link, os) {
  return (Object.hasOwn(APP_TARGETS, os) && link[`app-url-${os}`]) || link['app-url'] || '';
}

export function appName(value, name = '') {
  if (name) return name;
  const scheme = new URL(value).protocol;
  return APP_SCHEMES[scheme] ?? scheme.slice(0, -1);
}
