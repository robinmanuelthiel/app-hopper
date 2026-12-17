import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { parseLink } from '../site/src/links.js';
import { templateInput } from '../site/src/templates.js';

const pages = ['index.html', 'teach/index.html', 'imprint.html'];
const base = new URL('https://example.github.io/app-hopper/');
const site = new URL('../site/', import.meta.url);
const html = path => readFile(new URL(path, site), 'utf8');

test('pages show privacy points once and retain footer navigation to the imprint', async () => {
  for (const page of pages) {
    const source = await html(page);
    const body = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)?.[1];
    const footer = source.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer, `${page}: missing footer`);
    const privacy = page === 'index.html'
      ? source.match(/<ul class="privacy-note"[^>]*>([\s\S]*?)<\/ul>/)?.[1]
      : footer;
    assert.ok(privacy, `${page}: missing privacy points`);
    const points = page === 'index.html'
      ? ['No sign-up', 'No tracking', 'No stored links']
      : ['No tracking', 'No stored links', 'Just your browser'];
    for (const point of points) {
      assert.ok(privacy.includes(point), `${page}: missing privacy point`);
      assert.equal(body.split(point).length - 1, 1, `${page}: duplicate privacy point`);
    }
    if (page === 'index.html') {
      assert.deepEqual([...privacy.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(match => match[1]), points);
      assert.doesNotMatch(body, /Just your browser/);
      assert.doesNotMatch(footer, /No sign-up|No tracking|No stored links/);
      assert.match(source, /<ul class="privacy-note" role="list" aria-label="Privacy features">/);
    }
    assert.doesNotMatch(source, /A small tool for a smoother internet\.|class="trust-row"/);
    const imprint = footer.match(/href="([^"]+)"[^>]*>Imprint<\/a>/)?.[1];
    assert.ok(imprint, `${page}: missing imprint link`);
    assert.equal(new URL(imprint, new URL(page, base)).href, new URL('imprint.html', base).href);
  }
});

test('the homepage explains app-first opening with a user-chosen browser fallback', async () => {
  const source = await html('index.html');
  const headline = source.match(/<h1 id="generator-title">([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '');
  assert.equal(headline, 'One link into your app or the web.');
  const intro = source.match(/<div class="intro">([\s\S]*?)<\/div>/)?.[1];
  const lead = intro.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1];
  assert.match(lead, /app link and its web fallback in one shareable link/);
  assert.match(lead, /tries the app first and offers a browser option when you need it/);
  assert.doesNotMatch(lead, /agent/i);
  assert.match(intro, /href="\.\/teach\/"/);
  assert.ok(intro.indexOf('class="privacy-note"') > intro.indexOf('class="lead"'), 'Privacy notes should follow the introduction');
  assert.doesNotMatch(intro, /automatically redirect|fully private/i);
});

test('headline strokes are decorative rather than part of the accessible heading', async () => {
  const source = await html('index.html');
  const headline = source.match(/<h1 id="generator-title">([\s\S]*?)<\/h1>/)?.[1];
  const decorations = [...headline.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/g)];
  assert.ok(decorations.length);
  for (const [, attributes, content] of decorations) {
    assert.match(attributes, /aria-hidden="true"/);
    assert.match(attributes, /focusable="false"/);
    assert.doesNotMatch(content, /<(?:text|title|image|use)\b/);
  }
});

test('the generator card has one descriptive heading followed by a non-heading subtitle', async () => {
  const source = await html('index.html');
  const heading = source.match(/<div class="card generator-card">\s*<div class="card-heading">([\s\S]*?)<\/div>/)?.[1];
  assert.ok(heading);
  assert.match(heading, /^\s*<h2>Generate your own link<\/h2>\s*<p class="card-subtitle">Make your next hop<\/p>\s*$/);
  assert.equal([...source.matchAll(/<h[1-6]\b[^>]*>Generate your own link<\/h[1-6]>/g)].length, 1);
  assert.doesNotMatch(source, /<h[1-6]\b[^>]*>Make your next hop<\/h[1-6]>/);
});

test('the agent use case is tucked into a closed Why disclosure beside the Teach link', async () => {
  const source = await html('index.html');
  const actions = source.match(/<div class="agent-actions">([\s\S]*?)<\/details>/)?.[1];
  assert.ok(actions);
  assert.match(actions, /class="button outline teach-link" href="\.\/teach\/"/);
  assert.match(actions, /<details id="agent-why" class="agent-why">\s*<summary>Why\?<\/summary>/);
  assert.match(actions, /Teach it to use App Hopper so those links open in the right app/);
  assert.match(actions, /browser fallback when available/);
  assert.match(actions, /Sometimes you are on your computer, sometimes you are on your phone\./);
  assert.match(actions, /You have different apps installed, so ideally it sends you a link that supports both\./);
  assert.match(actions, /<button\b[^>]*type="button"[^>]*aria-label="Close explanation"/);
  assert.doesNotMatch(actions, /Show me how/);
});

test('public try-it links open the same-item launch page with meaningful hints and no raw URL labels', async () => {
  const source = await html('index.html');
  const section = source.match(/<section class="examples"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.equal([...source.matchAll(/<section class="examples"/g)].length, 1);
  assert.ok(source.indexOf(section) > source.indexOf('id="result"'), 'Examples follow the form in reading order');
  assert.doesNotMatch(source, /Link page opens\./);
  const expected = [
    ['spotify', 'Spotify link', {
      'app-url': 'spotify:track:4cOdK2wGLETKBW3PvgPWqT',
      'web-url': 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT',
      hint: 'Never Gonna Give You Up',
    }],
    ['apple-maps', 'Apple Maps link', {
      'app-url': 'maps://?ll=48.8584,2.2945&q=Eiffel%20Tower',
      'web-url': 'https://maps.apple.com/place?coordinate=48.8584,2.2945&name=Eiffel%20Tower',
      hint: 'Eiffel Tower',
    }],
    ['word', 'Word document', {
      'app-url': 'ms-word:ofv|u|https://calibre-ebook.com/downloads/demos/demo.docx',
      'web-url': 'https://calibre-ebook.com/downloads/demos/demo.docx',
      hint: 'calibre DOCX demo · web downloads the file',
    }],
  ];
  const anchors = [...section.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer">([^<]+) /g)];
  assert.equal(anchors.length, expected.length);
  for (const [index, [, href, label]] of anchors.entries()) {
    const [id, expectedLabel, expectedInput] = expected[index];
    const destination = new URL(href.replaceAll('&amp;', '&'), base);
    assert.equal(destination.origin, base.origin);
    assert.equal(destination.pathname, base.pathname);
    assert.equal(destination.search, '');
    assert.equal(label, expectedLabel);
    assert.doesNotMatch(label, /https?:|spotify:|maps:/);
    const input = parseLink(destination.hash);
    assert.deepEqual(input, { ...expectedInput, 'app-name': '' });
    assert.deepEqual(templateInput(id, input), input);
  }
});

test('local navigation and assets resolve within a project-base deployment', async () => {
  for (const page of pages) {
    for (const [, value] of (await html(page)).matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith('#')) continue;
      const destination = new URL(value, new URL(page, base));
      assert.equal(destination.origin, base.origin, `${page}: unexpected host: ${value}`);
      assert.ok(destination.pathname.startsWith(base.pathname), `${page}: escaped project base: ${value}`);
      assert.equal(destination.search, '', `${page}: unexpected query: ${value}`);
      const path = destination.pathname.slice(base.pathname.length);
      const file = new URL(path.endsWith('/') || !path ? `${path}index.html` : path, site);
      assert.ok((await stat(file)).isFile(), `${page}: missing target: ${value}`);
    }
  }
});

test('the compact launcher exposes the imprint through its details dialog', async () => {
  const source = await html('index.html');
  const dialog = source.match(/<dialog id="link-details"[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(dialog);
  assert.match(dialog, /<a href="\.\/imprint\.html">Imprint<\/a>/);
  assert.match(source, /<button id="show-details"[^>]*>Link details &amp; safety<\/button>/);
});

test('the imprint and its public contact information need no JavaScript or external assets', async () => {
  const source = await html('imprint.html');
  assert.match(source, /<h1\b[^>]*>Imprint<\/h1>/);
  assert.doesNotMatch(source, /<script\b/i);
  assert.match(source, /default-src 'none'/);
  for (const image of ['imprint.png', 'contact.png']) {
    assert.match(source, new RegExp(`<img[^>]+src="\\./assets/${image.replace('.', '\\.')}"[^>]+alt="[^"]{20,}"`));
    const bytes = await readFile(new URL(`assets/${image}`, site));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
  }
  assert.doesNotMatch(source, /<(?:img|link)\b[^>]*(?:src|href)="(?:https?:)?\/\//i);
});

test('each generator field orders its label, help, input, optional marker and warning together', async () => {
  const source = await html('index.html');
  const fields = [...source.matchAll(/<div class="field">([\s\S]*?)<\/div>/g)].map(match => match[1]);
  assert.equal(fields.length, 4);
  for (const [index, key] of ['app-name', 'app-url', 'web-url', 'hint'].entries()) {
    const inputId = key === 'hint' ? 'hint-input' : key;
    const field = fields[index];
    const parts = [
      `for="${inputId}"`, `id="${key}-help"`, `id="${inputId}"`,
      `id="${key}-optional"`, `id="${key}-warning"`, `id="${key}-warning-text"`,
    ].map(part => field.indexOf(part));
    assert.ok(parts.every(position => position !== -1), `${key}: missing field content`);
    assert.ok(parts.every((position, i) => i === 0 || position > parts[i - 1]), `${key}: incorrect field order`);
    assert.match(field, /class="field-warning" hidden/);
    assert.doesNotMatch(field.match(/<label[^>]*>(.*?)<\/label>/)[1], /optional/i);
  }
  assert.doesNotMatch(source, /template-notice/);
});


test('Teach explains the agent use case directly below its title without typographic thought dashes', async () => {
  const source = await html('teach/index.html');
  assert.match(source, /<h1 id="teach-title">[^<]*<em>agent\.<\/em><\/h1>\s*<p class="lead">Teach your AI agent to send you links that open notes, tasks, and files in the corresponding native apps, with an optional web fallback\.<\/p>/);
  assert.match(source, /best-effort automatic app-opening attempt/);
  assert.match(source, /does not detect installed apps or redirect to the web automatically/);
  assert.doesNotMatch(source, /[\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/u);
  const skill = await readFile(new URL('agent/SKILL.md', site), 'utf8');
  assert.doesNotMatch(skill, /[\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/u);
  assert.match(skill, /When sending the user a supported app resource, use an App Hopper link/);
  assert.match(skill, /Do not fabricate an unknown native URL/);
  assert.match(skill, /No code, script, or tool execution is needed/);
});
