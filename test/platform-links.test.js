import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_TARGETS, createLink, detectPlatform, hasAppUrl, parseLink, selectAppUrl } from '../site/src/links.js';
import { getTemplate, templateInput } from '../site/src/templates.js';

const base = 'https://hopinto.app/';
const ios = 'myapp://open/item/123?name=Example%20item';
const windows = 'mydesktop://open/item/123';
const web = 'https://example.com/items/123';
const resolve = (input, browser) => selectAppUrl(parseLink(new URL(createLink(base, input)).hash), detectPlatform(browser));

test('one fragment round-trips distinct app URLs and a matching web URL', () => {
  const fields = { 'app-url-windows': windows, 'app-url-ios': ios, 'web-url': web, hint: 'Item 123' };
  const generated = new URL(createLink(base + '?removed=true', fields));
  assert.equal(generated.search, '');
  assert.match(generated.hash, /Example%2520item/);
  const link = parseLink(generated.hash);
  assert.deepEqual(link, { 'app-url': '', 'app-name': '', ...fields });
  assert.equal(hasAppUrl(link), true);
  assert.equal(hasAppUrl(parseLink('#web-url=https%3A%2F%2Fexample.com')), false);
});

test('native destinations prefer an exact OS match, then the general link', () => {
  const fields = {
    'app-url': 'myapp://general',
    'app-url-ios': ios,
    'app-url-windows': windows,
    'app-url-ipados': 'myapp://tablet',
    'web-url': web,
  };
  assert.equal(resolve(fields, { userAgentData: { platform: 'Windows', mobile: false } }), windows);
  assert.equal(resolve(fields, { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', maxTouchPoints: 5 }), ios);
  assert.equal(resolve(fields, { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', platform: 'MacIntel', maxTouchPoints: 5 }), fields['app-url-ipados']);
  assert.equal(resolve({ ...fields, 'app-url-ipados': '' }, { userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)' }), fields['app-url']);
  assert.equal(resolve(fields, { userAgent: 'Mozilla/5.0 (Linux; Android 14; Tablet)' }), fields['app-url']);
  assert.equal(resolve(fields, {}), fields['app-url']);
  assert.equal(resolve({ 'app-url-windows': windows, 'web-url': web }, { userAgentData: { platform: 'macOS' } }), '');
  assert.equal(resolve({ 'app-url': ios, 'web-url': web }, {}), ios);
});

test('each selectable OS can be resolved from documented browser signals', () => {
  const cases = {
    windows: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', maxTouchPoints: 10 },
    macos: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel' },
    linux: { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' },
    chromeos: { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)', platform: 'Linux x86_64' },
    ios: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    ipados: { userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)' },
    android: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Tablet)' },
  };
  assert.deepEqual(Object.keys(APP_TARGETS), Object.keys(cases));
  for (const [os, browser] of Object.entries(cases)) {
    const url = `myapp://open/${os}`;
    assert.equal(resolve({ [`app-url-${os}`]: url }, browser), url);
  }
  assert.equal(detectPlatform({ userAgentData: { platform: 'Chrome OS' }, userAgent: cases.linux.userAgent }), 'chromeos');
  assert.equal(detectPlatform({ userAgentData: { platform: 'Android', mobile: false }, userAgent: cases.linux.userAgent }), 'android');
});

test('ambiguous signals do not choose an OS-specific link', () => {
  for (const browser of [
    { platform: 'Linux x86_64' },
    { userAgentData: { mobile: false } },
    { userAgentData: { mobile: true }, userAgent: 'Mozilla/5.0 (Linux) Mobile' },
    { userAgent: 'Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1)' },
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0)', userAgentData: { platform: 'macOS' } },
  ]) assert.equal(detectPlatform(browser), '');
});

test('all platform URLs are validated, including unselected variants', () => {
  for (const value of ['myapp:', 'myapp://', 'https://example.com', 'file:///example', 'obsidian://new?vault=Demo', 'zoomus://zoom.us/start?confno=123', 'zoomus://zoom.us/join?confno=123&zak=EXAMPLE']) {
    assert.throws(() => createLink(base, { 'app-url': ios, 'app-url-windows': value }));
    assert.throws(() => parseLink('#' + new URLSearchParams({ 'app-url': ios, 'app-url-windows': value })));
  }
  assert.throws(() => parseLink('#app-url-ios=one&app-url-ios=two'), /repeated/);
  assert.throws(() => parseLink('#app-url-watchos=one'), /unknown/);
  assert.throws(() => parseLink('#app-url-mobile=one'), /unknown/);
  assert.throws(() => createLink(base, { 'app-url-ios': '   ', 'app-name': 'Only a name' }), /Add an app URL/);
});

test('the Zoom template allows distinct join schemes but rejects any mismatched meeting', () => {
  const fields = {
    'app-url-windows': 'zoommtg://zoom.us/join?action=join&confno=123',
    'app-url-ios': 'zoomus://zoom.us/join?confno=123',
    'web-url': 'https://zoom.us/j/123',
  };
  assert.doesNotThrow(() => templateInput('zoom', fields));
  assert.throws(() => templateInput('zoom', { ...fields, 'app-url-ios': 'zoomus://zoom.us/join?confno=456' }), /same-item Zoom/);
  assert.throws(() => templateInput('zoom', { ...fields, 'app-url-ios': ios }), /Use a Zoom app URL/);
  assert.throws(() => templateInput('zoom', { ...fields, 'web-url': '', 'app-url-ios': 'zoomus://zoom.us/join?confno=456' }), /same item/);
});

test('the Google Maps template pairs documented iOS and Android Street View coordinates with the same web panorama', () => {
  const fields = getTemplate('google-maps').example;
  const link = templateInput('google-maps', fields);
  assert.equal(link['app-url'], '');
  assert.equal(resolve(link, { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' }), fields['app-url-ios']);
  assert.equal(resolve(link, { userAgent: 'Mozilla/5.0 (Linux; Android 14)' }), fields['app-url-android']);
  assert.equal(resolve(link, { userAgent: 'Mozilla/5.0 (Windows NT 10.0)' }), '');
  assert.throws(() => templateInput('google-maps', { ...fields, 'app-url-ios': fields['app-url-android'] }), /matching iOS/);
  assert.throws(() => templateInput('google-maps', { ...fields, 'app-url': fields['app-url-ios'] }), /not the general App URL/);
  assert.throws(() => templateInput('google-maps', { ...fields, 'app-url-android': 'google.streetview:cbll=0,0' }), /same-item/);
  assert.throws(() => templateInput('google-maps', { ...fields, 'web-url': '', 'app-url-android': 'google.streetview:cbll=0,0' }), /same item/);
  assert.throws(() => templateInput('google-maps', { ...fields, 'web-url': fields['web-url'] + '&api=1' }), /same-item/);
  assert.doesNotThrow(() => templateInput('google-maps', { 'web-url': fields['web-url'] }));
});
