import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { TEMPLATES, getTemplate, templateInput, templateValues } from '../site/src/templates.js';
import { createLink, parseLink } from '../site/src/links.js';
import { SKILL_TEXT } from '../site/src/skill-content.js';

const BASE = 'https://example.github.io/app-hopper/';

test('Generic is the default and accepts a custom native scheme', () => {
  assert.equal(TEMPLATES[0].id, 'generic');
  const input = { 'app-url': 'future-app://open/42', 'web-url': 'https://example.com/42' };
  assert.equal(templateInput('generic', input)['app-url'], input['app-url']);
  assert.equal(templateInput('generic', { hint: 'Find it manually' }).hint, 'Find it manually');
});

test('specialized form names default only when no draft value exists', () => {
  assert.equal(templateValues('generic')['app-name'], '');
  for (const template of TEMPLATES.filter(item => item.id !== 'generic')) {
    const id = template.id;
    assert.equal(template.fields['app-name'].enabled, true);
    assert.equal(templateValues(id)['app-name'], template.name);
    assert.throws(() => templateInput(id, templateValues(id)), /Add an app URL, a web URL, or a hint/);
    assert.equal(templateValues(id, { 'app-name': 'My app' })['app-name'], 'My app');
    assert.equal(templateValues(id, { 'app-name': '' })['app-name'], '');
  }
});

test('platform templates start with empty fields without restoring removed draft fields', () => {
  const fields = values => Object.fromEntries(Object.entries(values).filter(([key]) => key.startsWith('app-url-')));
  assert.deepEqual(fields(templateValues('generic')), {});
  assert.deepEqual(fields(templateValues('zoom')), { 'app-url-windows': '', 'app-url-ios': '' });
  assert.deepEqual(fields(templateValues('google-maps')), { 'app-url-ios': '', 'app-url-android': '' });
  const draft = { 'app-url-ios': getTemplate('google-maps').example['app-url-ios'] };
  assert.deepEqual(fields(templateValues('google-maps', draft)), draft);
});

test('form examples resolve name defaults without changing the catalog examples', () => {
  for (const template of TEMPLATES) {
    const values = templateValues(template.id, template.example);
    for (const [key, value] of Object.entries(template.example)) assert.equal(values[key], value);
    assert.equal(values['app-name'], template.example['app-name'] ?? template.name);
    const input = templateInput(template.id, values);
    assert.deepEqual(parseLink(new URL(createLink(BASE, input)).hash), input);
    if (template.id !== 'generic') assert.equal(Object.hasOwn(template.example, 'app-name'), false);
  }
});

test('every contributed template has complete form fields and a valid, round-tripping example', () => {
  const ids = new Set();
  for (const template of TEMPLATES) {
    assert.match(template.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(!ids.has(template.id), `Duplicate template: ${template.id}`);
    ids.add(template.id);
    assert.deepEqual(Object.keys(template.fields).sort(), ['app-name', 'app-url', 'hint', 'web-url']);
    for (const field of Object.values(template.fields)) assert.equal(typeof field.enabled, 'boolean');
    assert.ok(template.name && template.guidance.length);
    assert.equal(Object.hasOwn(template, 'description'), false);
    const example = templateInput(template.id, template.example);
    const url = new URL(createLink(BASE, example));
    assert.equal(url.search, '');
    assert.deepEqual(parseLink(url.hash), example);
    assert.ok(!url.hash.includes('template='));
  }
});

test('Obsidian excludes web fallbacks, while Generic still supports independently published notes', () => {
  const example = getTemplate('obsidian').example;
  assert.equal(getTemplate('obsidian').fields['web-url'].enabled, false);
  assert.equal(templateInput('obsidian', example)['web-url'], '');
  const input = { ...example, 'web-url': 'https://example.com/published-note' };
  assert.throws(() => templateInput('obsidian', input), /does not use web-url/);
  assert.equal(templateInput('generic', input)['web-url'], input['web-url']);
});

test('field help and optional warnings describe each field without repeating its optional marker', () => {
  for (const template of TEMPLATES) {
    assert.equal(Object.hasOwn(template, 'notice'), false);
    for (const [key, field] of Object.entries(template.fields)) {
      assert.equal(typeof field.placeholder, 'string');
      if (field.enabled) {
        assert.equal(typeof field.help, 'string', `${template.id}: missing help for ${key}`);
        assert.ok(field.help.trim(), `${template.id}: empty help for ${key}`);
      }
      if (field.help !== undefined) assert.doesNotMatch(field.help, /\boptional\b/i);
      if (field.warning !== undefined) {
        assert.equal(typeof field.warning, 'string', `${template.id}: invalid warning for ${key}`);
        assert.ok(field.warning.trim(), `${template.id}: empty warning for ${key}`);
      }
      if (!field.enabled) {
        assert.ok(field.warning, `${template.id}: explain unavailable ${key} at its own field`);
        assert.equal(template.example[key], undefined);
        assert.equal(template.patterns[key], undefined);
      }
    }
  }
});

test('form warnings are reserved for unavailable fields and compatibility stays in agent guidance', () => {
  const obsidian = getTemplate('obsidian').fields;
  assert.match(obsidian['web-url'].warning, /local Obsidian notes have no web view/i);
  assert.match(obsidian['web-url'].warning, /never publishes your notes/);
  assert.doesNotMatch(obsidian['web-url'].warning, /hidden/i);
  const outlook = getTemplate('outlook').fields;
  assert.match(outlook['app-url'].help, /email in Outlook/);
  assert.equal(outlook['app-url'].warning, undefined);
  const warnings = TEMPLATES.flatMap(template => Object.entries(template.fields)
    .filter(([, field]) => field.warning)
    .map(([key]) => `${template.id}:${key}`));
  assert.deepEqual(warnings, ['obsidian:web-url']);
  assert.doesNotMatch(outlook['app-url'].help, /device|account/);
  assert.match(getTemplate('outlook').guidance.join(' '), /Exact-message opening is platform\/account dependent/);
});

test('specialized templates reject the wrong app without restricting web-only Outlook links', () => {
  assert.throws(() => templateInput('obsidian', { 'app-url': 'ms-outlook://emails/message/open?restID=example' }), /choose Generic/);
  assert.throws(() => templateInput('outlook', { 'app-url': 'myapp://open/42' }), /choose Generic/);
  assert.equal(templateInput('outlook', { 'web-url': 'https://outlook.office.com/mail/' })['web-url'], 'https://outlook.office.com/mail/');
  assert.throws(() => getTemplate('not-a-template'), /Unknown template/);
});

test('the installed and website skills are identical and their example links match the catalog', async () => {
  const installed = await readFile(new URL('../skills/app-hopper/SKILL.md', import.meta.url), 'utf8');
  const download = await readFile(new URL('../site/agent/SKILL.md', import.meta.url), 'utf8');
  assert.equal(SKILL_TEXT, installed);
  assert.equal(download, installed);
  for (const template of TEMPLATES) {
    const example = createLink('https://hopinto.app/', template.example);
    assert.ok(installed.includes(example), `Missing skill example for ${template.id}`);
  }
});

test('published agent instructions consistently target the canonical website', async () => {
  const canonical = new URL('https://hopinto.app/');
  const skill = await readFile(new URL('../skills/app-hopper/SKILL.md', import.meta.url), 'utf8');
  const links = [...skill.matchAll(/^https:\/\/[^\s]+#.*$/gm)].map(match => new URL(match[0]));
  assert.equal(links.length, TEMPLATES.length + 2);
  for (const url of links) {
    assert.equal(url.origin, canonical.origin);
    assert.equal(url.pathname, '/');
    assert.equal(url.search, '');
  }
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const teach = await readFile(new URL('../site/teach/index.html', import.meta.url), 'utf8');
  const plugin = JSON.parse(await readFile(new URL('../.claude-plugin/plugin.json', import.meta.url), 'utf8'));
  assert.equal(plugin.homepage, 'https://hopinto.app/teach/');
  assert.equal(plugin.repository, 'https://github.com/robinmanuelthiel/app-hopper');
  assert.ok(readme.includes(canonical.href));
  for (const path of ['agent/SKILL.md', 'agent/app-hopper-skill.zip']) assert.ok(teach.includes(canonical.href + path));
  for (const text of [skill, readme, teach, plugin.homepage]) assert.doesNotMatch(text, /robinmanuelthiel\.github\.io|hoptino\.app/);
});

test('plugin package versions agree and marketplace points to the real plugin', async () => {
  const json = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
  const plugin = await json('../.claude-plugin/plugin.json');
  const marketplace = await json('../.claude-plugin/marketplace.json');
  const pkg = await json('../package.json');
  assert.equal(plugin.version, pkg.version);
  assert.equal(marketplace.plugins[0].name, plugin.name);
  assert.equal(marketplace.plugins[0].source, './');
});


test('Obsidian example hint is exactly its complete vault-relative file path', () => {
  const example = getTemplate('obsidian').example;
  const url = new URL(example['app-url']);
  assert.equal(example.hint, url.searchParams.get('file'));
  assert.equal(example.hint, 'Projects/Hello world.md');
});


test('App URL help explains Generic schemes and shows concise shapes for named templates', () => {
  const shapes = {
    obsidian: 'obsidian://open?vault=',
    outlook: 'ms-outlook://emails/message/open?restID=', notion: 'notion://app.notion.com/p/',
    todoist: 'todoist://task?id=', spotify: 'spotify:track:', figma: 'figma://file/',
    miro: 'miroapp://miro.com/app/board/', word: 'ms-word:ofv|u|https://',
    excel: 'ms-excel:ofv|u|https://', powerpoint: 'ms-powerpoint:ofv|u|https://',
    teams: 'msteams://teams.microsoft.com/l/channel/', vscode: 'vscode://file/',
    zoom: 'zoommtg://zoom.us/join?action=join&confno=', 'apple-maps': 'maps://?ll=',
    'google-maps': 'comgooglemaps://?center=',
  };
  assert.equal(Object.keys(shapes).length, TEMPLATES.length - 1);
  for (const template of TEMPLATES) {
    const { help, placeholder } = template.fields['app-url'];
    if (template.id === 'generic') {
      assert.match(placeholder, /^[a-z][a-z0-9+.-]*:\/\/.+/i);
      assert.match(help, /URL scheme/i);
      assert.doesNotMatch(help, /:\/\//);
    } else {
      assert.ok(help.includes(shapes[template.id]), `${template.id}: missing native URI shape`);
    }
    assert.ok(help.length <= 100, `${template.id}: keep field help concise`);
    assert.equal(Object.hasOwn(template, 'description'), false);
  }
});


test('the upload ZIP contains the canonical skill and matching format reference', async () => {
  const path = new URL('../site/agent/app-hopper-skill.zip', import.meta.url);
  const files = JSON.parse(execFileSync('python3', ['-c', `
import json, sys, zipfile
from urllib.parse import unquote, urlparse
with zipfile.ZipFile(unquote(urlparse(sys.argv[1]).path)) as archive:
    assert archive.testzip() is None
    print(json.dumps({name: archive.read(name).decode('utf-8') for name in archive.namelist()}))
`, path.href], { encoding: 'utf8' }));
  assert.deepEqual(Object.keys(files).sort(), ['app-hopper/SKILL.md', 'app-hopper/references/templates.md']);
  assert.equal(files['app-hopper/SKILL.md'], SKILL_TEXT);
  assert.equal(files['app-hopper/references/templates.md'], await readFile(new URL('../skills/app-hopper/references/templates.md', import.meta.url), 'utf8'));
  assert.ok(files['app-hopper/SKILL.md'].includes('https://hopinto.app/#app-url='));
});
