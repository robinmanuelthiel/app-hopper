import test from 'node:test';
import assert from 'node:assert/strict';
import { appName, createLink, parseLink, validateLink } from '../site/src/links.js';

const BASE = 'https://example.github.io/app-hopper/';
const APP = 'obsidian://open?vault=Demo&file=Projects%2FHello%20world';
const WEB = 'https://example.com/notes?q=hello%20world#section';

test('the bare landing page is the generator', () => {
  assert.equal(parseLink(''), null);
  assert.equal(parseLink('#'), null);
});

test('at least one nonempty field is required', () => {
  for (const input of [{}, { hint: '   ' }, { 'app-url': '', 'web-url': '' }]) {
    assert.throws(() => createLink(BASE, input), /Add an app URL/);
  }
});

test('every nonempty field combination round-trips through the fragment', () => {
  for (let mask = 1; mask < 8; mask++) {
    const input = {};
    if (mask & 1) input['app-url'] = APP;
    if (mask & 2) input['web-url'] = WEB;
    if (mask & 4) input.hint = 'Projects/Hello world 🦗\nA second line & 100% useful #context';
    const output = new URL(createLink(BASE, input));
    assert.equal(output.search, '');
    assert.deepEqual(parseLink(output.hash), validateLink(input));
  }
});

test('the generator drops previous query and fragment data', () => {
  const output = new URL(createLink(`${BASE}?not-for-server=secret#hint=old`, { hint: 'new' }));
  assert.equal(output.origin + output.pathname, BASE);
  assert.equal(output.search, '');
  assert.deepEqual(parseLink(output.hash), { 'app-url': '', 'web-url': '', hint: 'new' });
});

test('mail message IDs, unicode, percent signs, and nested fragments survive encoding once', () => {
  const input = {
    'app-url': 'ms-outlook://emails/message/open?restID=AAMk%2F%2B%3D',
    'web-url': 'https://outlook.office.com/mail/deeplink/read/AAMk%2F%2B%3D?x=1&y=2',
    hint: 'Öffne die Notiz: 你好 + # & %',
  };
  assert.deepEqual(parseLink(new URL(createLink(BASE, input)).hash), input);
});

test('hint text stays literal, including HTML-like content', () => {
  const hint = '<img src=x onerror=alert(1)> & <script>alert(1)</script>';
  assert.equal(parseLink(new URL(createLink(BASE, { hint })).hash).hint, hint);
});

test('executable, local-file, browser, web, and protocol-relative app URLs are rejected', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,test', 'file:///etc/passwd', 'vbscript:msgbox(1)', 'https://example.com', 'blob:https://example.com/id', 'chrome://settings', 'view-source:https://example.com', 'shell:AppsFolder', 'powershell:test', '//example.com', 'not a URL']) {
    assert.throws(() => validateLink({ 'app-url': value }));
  }
});

test('unknown native app schemes work without a registry entry', () => {
  for (const value of ['myapp://open/item/123', 'new-app+beta.v2:open?item=42', 'tel:+41123456789', 'intent://open/#Intent;scheme=example;end']) {
    const generated = new URL(createLink(BASE, { 'app-url': value }));
    assert.equal(parseLink(generated.hash)['app-url'], value);
    assert.equal(appName(value), new URL(value).protocol.slice(0, -1));
  }
});

test('web fallbacks require HTTPS without embedded credentials', () => {
  for (const value of ['http://example.com', 'javascript:alert(1)', '//example.com', 'https://user:pass@example.com', 'file:///tmp/test']) {
    assert.throws(() => validateLink({ 'web-url': value }));
  }
  assert.equal(validateLink({ 'web-url': WEB })['web-url'], WEB);
});

test('control characters and unencoded whitespace in URLs are rejected', () => {
  for (const value of ['java\nscript:alert(1)', 'https://exa\tmple.com', 'https://example.com/a b']) {
    assert.throws(() => validateLink({ 'web-url': value }));
  }
});

test('supported app schemes map to a human-readable name', () => {
  const examples = [
    [APP, 'Obsidian'],
    ['ms-outlook://emails/message/open?restID=example', 'Outlook'],
    ['message://%3Cexample%40example.com%3E', 'Apple Mail'],
    ['mailto:hello@example.com', 'Email'],
    ['notion://www.notion.so/example', 'Notion'],
    ['applenotes://showNote?identifier=example', 'Apple Notes'],
  ];
  for (const [url, name] of examples) {
    assert.equal(appName(validateLink({ 'app-url': url })['app-url']), name);
  }
});

test('Obsidian open is allowed, but editing actions are not', () => {
  for (const value of ['obsidian://new?name=oops', 'obsidian://advanced-uri?mode=overwrite', 'obsidian:open', 'obsidian://open/another-action']) {
    assert.throws(() => validateLink({ 'app-url': value }), /obsidian:\/\/open/);
  }
});

test('duplicate and unknown fragment fields fail closed', () => {
  for (const hash of ['#hint=a&hint=b', '#app-url=x&app-url=y', '#unknown=x', '#__proto__=bad', '#hint=ok&redirect=https://example.com']) {
    assert.throws(() => parseLink(hash));
  }
});

test('oversized fields are rejected before launching', () => {
  assert.throws(() => validateLink({ hint: 'x'.repeat(2001) }), /2,000/);
  assert.throws(() => validateLink({ 'web-url': `https://example.com/${'x'.repeat(16384)}` }), /too long/);
  assert.throws(() => parseLink(`#hint=${'x'.repeat(120001)}`), /too long/);
});
