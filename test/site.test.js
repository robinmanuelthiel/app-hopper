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
  assert.equal(headline, 'One link. To the app or the web.');
  assert.ok(source.includes(`<title>App Hopper · ${headline}</title>`));
  const intro = source.match(/<div class="intro">([\s\S]*?)<\/div>/)?.[1];
  const lead = intro.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1];
  assert.match(lead, /Share one link to an email, task, or file/);
  assert.match(lead, /tries the app first.*If the link includes a web version, you can choose <strong>Open in Web<\/strong>/);
  assert.doesNotMatch(lead, /agent/i);
  assert.match(intro, /href="\.\/teach\/"/);
  assert.ok(intro.indexOf('class="privacy-note"') > intro.indexOf('class="lead"'), 'Privacy notes should follow the introduction');
  assert.doesNotMatch(intro, /automatically redirect|fully private/i);
});

test('headline strokes are decorative rather than part of the accessible heading', async () => {
  const source = await html('index.html');
  const headline = source.match(/<h1 id="generator-title">([\s\S]*?)<\/h1>/)?.[1];
  const decorations = [...headline.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/g)];
  assert.equal(decorations.length, 1);
  assert.match(headline, /<span class="headline-green">app<\/span>/);
  assert.match(headline, /<em class="headline-emphasis marked-word">or<svg/);
  assert.match(headline, /<\/em> the <span class="headline-green">web<\/span>\./);
  assert.equal([...decorations[0][2].matchAll(/<path\b/g)].length, 2);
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

test('the agent use case has a short summary and a closed Why disclosure beside the Teach link', async () => {
  const source = await html('index.html');
  const summary = source.match(/<h2 id="agent-title">Built for AI Agents\.<\/h2>\s*<p>([^<]*)<\/p>/)?.[1];
  assert.ok(summary);
  assert.match(summary, /without knowing which apps you have installed.*Ask yours to use App Hopper/);
  assert.doesNotMatch(summary, /Outlook/);
  const actions = source.match(/<div class="agent-actions">([\s\S]*?)<\/details>/)?.[1];
  assert.ok(actions);
  assert.match(actions, /class="button outline teach-link" href="\.\/teach\/"/);
  assert.match(actions, /<details id="agent-why" class="agent-why">\s*<summary>Why\?<\/summary>/);
  assert.match(actions, /doesn’t switch to the browser automatically/);
  assert.match(actions, /link to an email.*open it in Outlook.*computer without Outlook.*Open in Web.*same email.*if your agent included its web address/);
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
    ['generic', 'Wikipedia article', {
      'app-url': 'wikipedia://en.wikipedia.org/wiki/Apollo_11',
      'web-url': 'https://en.wikipedia.org/wiki/Apollo_11',
      hint: 'Apollo 11 · Wikipedia for iOS', 'app-name': 'Wikipedia',
    }],
    ['generic', 'Apple Podcasts show', {
      'app-url': 'podcasts://podcasts.apple.com/us/podcast/nasas-curious-universe/id1505624059',
      'web-url': 'https://podcasts.apple.com/us/podcast/nasas-curious-universe/id1505624059',
      hint: 'NASA’s Curious Universe · Apple Podcasts for Mac', 'app-name': 'Apple Podcasts',
    }],
    ['generic', 'Telegram channel', {
      'app-url': 'tg://resolve?domain=telegram', 'web-url': 'https://t.me/s/telegram',
      hint: 'Telegram News · official public channel', 'app-name': 'Telegram',
    }],
  ];
  assert.doesNotMatch(section, /ms-word|calibre|download|<p\b/);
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
    assert.deepEqual(input, { 'app-name': '', ...expectedInput });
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
      if (path.endsWith('.svg') && destination.hash) {
        assert.ok((await html(path)).includes(`id="${destination.hash.slice(1)}"`), `${page}: missing SVG layer: ${value}`);
      }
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
  for (const [tag] of source.matchAll(/<(?:img|link)\b[^>]*>/gi)) {
    if (tag.includes('rel="canonical"')) continue;
    assert.doesNotMatch(tag, /(?:src|href)="(?:https?:)?\/\//i);
  }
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
  const introduction = source.match(/<h1 id="teach-title">[^<]*<em>agent\.<\/em><\/h1>\s*<p class="lead">([^<]+)<\/p>/)?.[1];
  assert.ok(introduction, 'The rationale should be visible directly below the title');
  for (const point of ['Outlook', 'work computer', 'computer without Outlook', 'one App Hopper link', 'Open in Web', 'same email']) assert.ok(introduction.includes(point));
  assert.match(source, /When you mention an email, task, note, or file.*https:\/\/hopinto\.app\/agent\/SKILL\.md/);
  assert.match(source, /does not detect installed apps or redirect to the web automatically/);
  assert.doesNotMatch(source, /[\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/u);
  const skill = await readFile(new URL('agent/SKILL.md', site), 'utf8');
  assert.doesNotMatch(skill, /[\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/u);
  assert.match(skill, /When you mention an email.*one App Hopper link/);
  assert.match(skill, /include the HTTPS link to the same item whenever available/);
  assert.match(skill, /Do not fabricate an unknown native URL/);
  assert.match(skill, /No code, script, or tool execution is needed/);
});


test('template summaries are absent from the form, renderer, styles, and resource generator', async () => {
  for (const path of ['../site/index.html', '../site/src/app.js', '../site/styles.css', '../scripts/build-resources.js']) {
    const source = await readFile(new URL(path, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /template-description|template\.description/);
  }
  const source = await html('index.html');
  assert.match(source, /<select id="template"><\/select>/);
  assert.match(source, /<p id="app-url-help" class="field-description"><\/p>/);
  assert.match(source, /id="app-url"[^>]*aria-describedby="app-url-help"/);
});

test('static social metadata uses one canonical public preview, independent of link fragments', async () => {
  const source = await html('index.html');
  const head = source.match(/<head>([\s\S]*?)<\/head>/)[1];
  const tags = [...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)];
  const metadata = Object.fromEntries(tags.map(([, key, value]) => [key, value]));
  assert.equal([...head.matchAll(/rel="canonical"/g)].length, 1);
  assert.match(head, /<link rel="canonical" href="https:\/\/hopinto\.app\/">/);
  assert.equal(metadata['og:type'], 'website');
  assert.equal(metadata['og:site_name'], 'App Hopper');
  assert.equal(metadata['og:url'], 'https://hopinto.app/');
  assert.equal(metadata['twitter:card'], 'summary_large_image');
  const image = 'https://hopinto.app/assets/og-image.png';
  assert.equal(metadata['og:image'], image);
  assert.equal(metadata['twitter:image'], image);
  assert.equal(metadata['og:image:type'], 'image/png');
  assert.equal(metadata['og:image:width'], '1200');
  assert.equal(metadata['og:image:height'], '630');
  for (const key of ['og:title', 'twitter:title']) assert.equal(metadata[key], head.match(/<title>([^<]+)<\/title>/)[1]);
  for (const key of ['og:description', 'twitter:description', 'og:image:alt', 'twitter:image:alt']) assert.ok(metadata[key].length > 40);
  const social = tags.filter(([, key]) => /^(og:|twitter:)/.test(key));
  assert.equal(new Set(social.map(([, key]) => key)).size, social.length);
  for (const [, , value] of social) assert.doesNotMatch(value, /#|app-url|web-url|hint=|hoptino\.app|github\.io/);
  const png = await readFile(new URL('assets/og-image.png', site));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 1_000_000);
});


test('shared headers use a decorative local GitHub mark without changing source link names', async () => {
  for (const page of pages) {
    const source = await html(page);
    const link = source.match(/<a class="source-link"[^>]*>[\s\S]*?<\/a>/)[0];
    assert.match(link, /href="https:\/\/github\.com\/robinmanuelthiel\/app-hopper"/);
    assert.match(link, /<svg class="github-icon"[^>]*fill="currentColor"[^>]*aria-hidden="true"[^>]*focusable="false">/);
    assert.match(link, /<\/svg>View source/);
    assert.doesNotMatch(link, /<title|<image|<use/);
  }
});
