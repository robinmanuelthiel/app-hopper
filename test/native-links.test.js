import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, getTemplate, templateInput } from '../site/src/templates.js';
import { PLATFORM_FIELDS, appName, createLink, parseLink, validateLink } from '../site/src/links.js';

const BASE = 'https://example.github.io/app-hopper/';
const PAGE = '00000000000040008000000000000000';
const CHANNEL = '19%3AEXAMPLE_CHANNEL%40thread.tacv2';
const GROUP = '11111111-1111-4111-8111-111111111111';
const TENANT = '22222222-2222-4222-8222-222222222222';

function roundTrip(input) {
  const wrapped = new URL(createLink(BASE, input));
  assert.equal(wrapped.search, '');
  assert.deepEqual(parseLink(wrapped.hash), validateLink(input));
  return wrapped.hash;
}

test('the catalog contains sourced templates with recognized schemes and same-item examples', () => {
  const ids = ['notion', 'todoist', 'spotify', 'figma', 'miro', 'word', 'excel', 'powerpoint', 'teams', 'vscode', 'zoom', 'google-maps', 'apple-maps'];
  assert.equal(TEMPLATES.length, 16);
  for (const id of ids) {
    const template = getTemplate(id);
    assert.ok(template.sources.length, `${id}: format evidence`);
    for (const source of template.sources) {
      assert.equal(new URL(source.url).protocol, 'https:');
      assert.ok(source.title && source.note);
    }
    const example = templateInput(id, template.example);
    const native = ['app-url', ...PLATFORM_FIELDS].map(key => example[key]).filter(Boolean);
    assert.ok(native.length, `${id}: at least one app destination`);
    for (const url of native) assert.equal(appName(url), template.name);
    if (id !== 'vscode') assert.ok(example['web-url']);
    roundTrip(example);
  }
  assert.equal(getTemplate('vscode').fields['web-url'].enabled, true);
  assert.equal(getTemplate('vscode').example['web-url'], undefined);
});

test('scheme-only mappings preserve copied paths, escapes, queries, views, and fragments', () => {
  for (const [id, web, scheme] of [
    ['notion', `https://app.notion.com/p/${PAGE}?v=${PAGE}&title=Demo%20page#block%2Fexample`, 'notion:'],
    ['notion', `https://www.notion.so/Example%20page-${PAGE}?pvs=4#${PAGE}`, 'notion:'],
    ['notion', `https://notion.so/demo/Example-${PAGE}?v=${PAGE}`, 'notion:'],
    ['miro', 'https://miro.com/app/board/EXAMPLE%3D/?moveToWidget=EXAMPLE%2FITEM&cot=14#example', 'miroapp:'],
    ['teams', `https://teams.microsoft.com/l/channel/${CHANNEL}/Example%20channel?groupId=${GROUP}&tenantId=${TENANT}`, 'msteams:'],
  ]) {
    const native = web.replace('https:', scheme);
    const link = templateInput(id, { 'app-url': native, 'web-url': web });
    assert.equal(link['app-url'], native);
    assert.equal(link['web-url'], web);
    const hash = roundTrip(link);
    assert.equal(new URLSearchParams(hash.slice(1)).get('app-url'), native);
    if (native.includes('%')) assert.ok(hash.includes('%25'));
  }
});

test('Todoist task IDs are opaque strings, not numeric-only, and are not silently translated', () => {
  for (const id of ['EXAMPLE_TASK_ID', '6ExampleTaskAbCd', '1234567890']) {
    const input = { 'app-url': `todoist://task?id=${id}`, 'web-url': `https://app.todoist.com/app/task/${id}` };
    assert.equal(templateInput('todoist', input)['app-url'], input['app-url']);
    roundTrip(input);
  }
});

test('Spotify supports each finite content type without slashes, preserving case-sensitive IDs', () => {
  for (const type of ['track', 'album', 'artist', 'playlist', 'show', 'episode']) {
    const input = { 'app-url': `spotify:${type}:AbC012zZ`, 'web-url': `https://open.spotify.com/${type}/AbC012zZ?si=EXAMPLE` };
    assert.equal(templateInput('spotify', input)['app-url'], input['app-url']);
    roundTrip(input);
  }
});

test('Figma uses the file authority, preserving both copied node-id spellings', () => {
  for (const node of ['1-2', '1%3A2']) {
    const input = { 'app-url': `figma://file/EXAMPLEFigmaFileKey1234?node-id=${node}`, 'web-url': `https://www.figma.com/design/EXAMPLEFigmaFileKey1234/Example?node-id=${node}&t=EXAMPLE#example` };
    assert.equal(templateInput('figma', input)['app-url'], input['app-url']);
    roundTrip(input);
  }
  templateInput('figma', { 'app-url': 'figma://file/EXAMPLE', 'web-url': 'https://www.figma.com/file/EXAMPLE/Example' });
});

test('Office opaque URLs retain the full nested query, percent escapes, and fragment through the outer layer', () => {
  for (const [id, extension] of [['word', 'docx'], ['excel', 'xlsx'], ['powerpoint', 'pptx']]) {
    const embedded = `https://files.example.com/Project%20Plan.${extension}?version=1&lang=en#section%20one`;
    const input = { 'app-url': `ms-${id}:ofv|u|${embedded}`, 'web-url': embedded };
    const hash = roundTrip(templateInput(id, input));
    assert.ok(hash.includes('%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan'));
    assert.ok(hash.includes('%3Fversion%3D1%26lang%3Den%23section%2520one'));
    assert.equal(parseLink(hash)['app-url'], input['app-url']);
  }
  const exact = 'ms-word%3Aofv%7Cu%7Chttps%3A%2F%2Ffiles.example.com%2FProject%2520Plan.docx%3Fversion%3D1%26lang%3Den';
  assert.equal(parseLink(`#app-url=${exact}`)['app-url'], 'ms-word:ofv|u|https://files.example.com/Project%20Plan.docx?version=1&lang=en');
});

test('Teams also accepts copied message and existing-chat navigation, not only channels', () => {
  for (const path of [
    `/l/message/${CHANNEL}/1234567890?tenantId=${TENANT}&groupId=${GROUP}&parentMessageId=1234567890&teamName=Example%20team&channelName=Example%20channel&createdTime=1234567890`,
    '/l/chat/19%3AEXAMPLE_CHAT%40thread.v2/conversations',
  ]) {
    const input = { 'app-url': `msteams://teams.microsoft.com${path}`, 'web-url': `https://teams.microsoft.com${path}` };
    roundTrip(templateInput('teams', input));
  }
});

test('VS Code opens absolute POSIX/Windows paths and Insiders without inventing a web fallback', () => {
  for (const path of ['/Example/project/README.md', '/c:/Example/project/README.md:12:1', '/Example/Project%20Demo/README.md:12']) {
    for (const scheme of ['vscode:', 'vscode-insiders:']) roundTrip(templateInput('vscode', { 'app-url': `${scheme}//file${path}` }));
  }
  assert.equal(appName('vscode-insiders://file/Example/README.md'), 'VS Code Insiders');
  templateInput('vscode', { ...getTemplate('vscode').example, 'web-url': 'https://code.example.com/verified-resource-at-version' });
  assert.throws(() => templateInput('vscode', { ...getTemplate('vscode').example, 'web-url': 'https://vscode.dev/redirect?url=vscode%3A...' }), /same-item/);
});

test('Zoom preserves the original invitation host/query without translating its opaque pwd token', () => {
  const input = { ...getTemplate('zoom').example, 'web-url': 'https://example.zoom.us/j/00000000000?pwd=FICTIONAL_OPAQUE_TOKEN&omn=00000' };
  roundTrip(templateInput('zoom', input));
  for (const key of ['app-url-windows', 'app-url-ios']) assert.equal(new URL(input[key]).searchParams.has('pwd'), false);
  assert.equal(getTemplate('zoom').fields['app-url'].warning, undefined);
  assert.match(getTemplate('zoom').guidance.join(' '), /legacy and best-effort/i);
  assert.match(getTemplate('zoom').guidance.join(' '), /Never translate an opaque HTTPS invite pwd token/);
});

test('Apple Maps accepts only finite coordinate pins within ranges and preserves encoded labels', () => {
  for (const [lat, lon] of [['0', '0'], ['-90', '180'], ['90', '-180'], ['12.5', '-0.25']]) {
    const input = { 'app-url': `maps://?ll=${lat},${lon}&q=Fictional%20Demo%20Pin%20%26%20Park`, 'web-url': `https://maps.apple.com/place?coordinate=${lat},${lon}&name=Fictional%20Demo%20Pin%20%26%20Park` };
    roundTrip(templateInput('apple-maps', input));
  }
  roundTrip(templateInput('apple-maps', { 'app-url': 'maps://?ll=0,0', 'web-url': 'https://maps.apple.com/place?coordinate=0,0' }));
});

const rejected = {
  notion: [
    `notion://www.notion.com/help/${PAGE}`, `notion://example.notion.site/${PAGE}`,
    `notion://mail.notion.so/${PAGE}`, `notion://calendar.notion.so/${PAGE}`, 'notion://app.notion.com/p/EXAMPLE_DATABASE_ID',
  ],
  todoist: ['todoist://addtask?content=Example', 'todoist://openquickadd', 'todoist://search?query=Example', 'todoist://task', 'todoist://task?id=', 'todoist://task?id=a&id=b', 'todoist://task?id=a&content=b', 'todoist://task/123?id=a', 'todoist://task:123?id=a'],
  spotify: ['spotify://track/abc', 'spotify:Track:abc', 'spotify:track:', 'spotify:track:a_b', 'spotify:local:artist:album:song', 'spotify:search:example', 'spotify:user:example:playlist:abc', 'spotify:track:abc?play=true'],
  figma: ['figma://www.figma.com/design/EXAMPLE/Example', 'figma:///file/EXAMPLE', 'figma://design/EXAMPLE', 'figma://community/EXAMPLE', 'figma://file/EXAMPLE?node-id=', 'figma://file/EXAMPLE?node-id=a&node-id=b', 'figma://file/EXAMPLE?action=edit', 'figma://file/EXAMPLE/command'],
  miro: ['miroapp://miro.com/open/EXAMPLE', 'miroapp://evil.example/app/board/EXAMPLE/', 'miroapp://user@miro.com/app/board/EXAMPLE/', 'miroapp://miro.com:123/app/board/EXAMPLE/', 'miroapp://miro.com/app/board/', 'miroapp://miro.com/app/board/EXAMPLE/extra'],
  word: ['ms-word:ofe|u|https://files.example.com/a.docx', 'ms-word:nft|u|https://files.example.com/a.docx', 'ms-word://ofv|u|https://files.example.com/a.docx', 'ms-word:ofv|u|file:///tmp/a.docx', 'ms-word:ofv|u|http://files.example.com/a.docx', 'ms-word:ofv|u|https://user:pass@files.example.com/a.docx', 'ms-word:ofv|u|https://files.example.com/a.docx|p|callback', 'ms-word:ofv|u|https://files.example.com/a%7Cc%7Ccallback.docx', 'ms-word:ofv|u|https://files.example.com/a%257Cs%257Ccallback.docx', 'ms-word:ofv|u|https://files.example.com/Doc.aspx?sourcedoc=EXAMPLE', 'ms-word:ofv|u|https://files.example.com/:w:/r/a.docx'],
  excel: ['ms-excel:ofe|u|https://files.example.com/a.xlsx', 'ms-excel:ofv|u|https://files.example.com/a.xlsx|c|command'],
  powerpoint: ['ms-powerpoint:nft|u|https://files.example.com/a.pptx', 'ms-powerpoint:ofv|u|https://files.example.com/a.pptx%7Cp%7Ccallback'],
  teams: ['msteams:https://teams.microsoft.com/l/chat/EXAMPLE/conversations', 'msteams://teams.live.com/l/chat/EXAMPLE/conversations', 'msteams://teams.microsoft.com/l/chat/0/0?users=example%40example.com', 'msteams://teams.microsoft.com/l/call/0/0?users=example%40example.com', 'msteams://teams.microsoft.com/l/meeting/new', 'msteams://teams.microsoft.com/l/app/EXAMPLE', 'msteams://teams.microsoft.com/l/chat/EXAMPLE/conversations?message=Prefilled', `msteams://teams.microsoft.com/l/channel/${CHANNEL}/Example?groupId=${GROUP}&tenantId=invalid`, `msteams://teams.microsoft.com/l/channel/${CHANNEL}/Example?groupId=${GROUP}&tenantId=${TENANT}&tenantId=${TENANT}`],
  vscode: ['vscode://publisher.extension/command', 'vscode://vscode.git/clone?url=https://example.com/repo', 'vscode://settings/Example', 'vscode://vscode-remote/Example', 'vscode://file/', 'vscode://file/c:relative', 'vscode://file/Example/README.md:0', 'vscode://file/Example/README.md:12:0', 'vscode://file/Example/README.md:-1', 'vscode://file/Example/README.md?command=run', 'vscode://file/Example/README.md#command'],
  zoom: ['zoommtg://zoom.us/start?action=start&confno=00000000000', 'zoommtg://zoom.us/join?action=join&confno=abc', 'zoommtg://zoom.us/join?action=join&confno=1&confno=2', 'zoommtg://zoom.us/join?action=join&confno=1&zak=EXAMPLE', 'zoommtg://zoom.us/join?action=join&confno=1&uname=Prefilled', 'zoommtg://zoom.us/join?action=host&confno=1', 'zoommtg://example.zoom.us/join?action=join&confno=1', 'zoommtg://zoom.us:123/join?action=join&confno=1'],
  'google-maps': ['comgooglemaps://?center=91,0&mapmode=streetview', 'comgooglemaps://?center=0,0&mapmode=standard', 'comgooglemaps://foo?center=0,0&mapmode=streetview', 'comgooglemaps://?center=0,0&center=1,1&mapmode=streetview', 'google.streetview:foo=0,0', 'google.streetview:cbll=0,181', 'google.streetview:cbll=0,0?extra=value', 'google.streetview:cbll=0,0#fragment'],
  'apple-maps': ['maps://maps.apple.com/?ll=0,0', 'maps:///?ll=0,0', 'maps://?ll=91,0', 'maps://?ll=0,-181', 'maps://?ll=NaN,0', 'maps://?ll=Infinity,0', 'maps://?ll=1e999,0', 'maps://?ll=,0', 'maps://?ll=0,0,0', 'maps://?ll=0,0&ll=1,1', 'maps://?ll=0,0&daddr=1,1', 'maps://?ll=0,0&report=issue'],
};

for (const [id, values] of Object.entries(rejected)) {
  test(`${getTemplate(id).name} rejects unsafe or out-of-scope shapes even without a template ID`, () => {
    for (const value of values) {
      assert.throws(() => validateLink({ 'app-url': value }), undefined, value);
      assert.throws(() => templateInput('generic', { 'app-url': value }), undefined, value);
      assert.throws(() => parseLink(`#${new URLSearchParams({ 'app-url': value })}`), undefined, value);
    }
  });
}

test('known mappings reject mismatched web resources while web-only and hint-only forms remain useful', () => {
  for (const [id, web] of [
    ['notion', 'https://app.notion.com/p/11111111111141118111111111111111'],
    ['todoist', 'https://app.todoist.com/app/task/OTHER_EXAMPLE'],
    ['spotify', 'https://open.spotify.com/album/0000000000000000000000'],
    ['figma', 'https://www.figma.com/design/OTHER_EXAMPLE/Example?node-id=1-2'],
    ['miro', 'https://miro.com/app/board/OTHER_EXAMPLE/'],
    ['teams', `https://teams.microsoft.com/l/channel/19%3AOTHER_EXAMPLE%40thread.tacv2/Example%20channel?groupId=${GROUP}&tenantId=${TENANT}`],
    ['zoom', 'https://example.zoom.us/j/11111111111'],
    ['apple-maps', 'https://maps.apple.com/place?coordinate=1,1&name=Fictional%20Demo%20Pin'],
  ]) {
    assert.throws(() => templateInput(id, { ...getTemplate(id).example, 'web-url': web }), /same-item/);
  }
  for (const template of TEMPLATES.filter(item => item.id !== 'generic')) {
    assert.equal(templateInput(template.id, { hint: 'Find the example manually' }).hint, 'Find the example manually');
    if (template.example['web-url']) templateInput(template.id, { 'web-url': template.example['web-url'] });
  }
});

test('Generic and previously valid Obsidian links keep their contract', () => {
  for (const native of ['custom-app+v2:open?item=42', 'future-app://open/item/42', 'intent://open/#Intent;scheme=example;end']) {
    roundTrip(templateInput('generic', { 'app-url': native, 'web-url': 'https://example.com/independent-fallback', 'app-name': 'Custom app' }));
  }
  const input = { 'app-url': 'obsidian://open?vault=Demo&file=Projects%2FHello%20world.md', 'web-url': 'https://example.com/published-note', hint: 'Projects/Hello world.md' };
  roundTrip(templateInput('generic', input));
  assert.throws(() => templateInput('obsidian', input), /does not use web-url/);
  assert.throws(() => parseLink('#app-url=obsidian%3A%2F%2Fopen%3Fvault%3DDemo%26append%3Dtext'), /existing notes/);
});

test('Teams preserves private/shared-channel flags and narrowly scoped chat-message context', () => {
  const channel = `/l/channel/${CHANNEL}/Example?groupId=${GROUP}&tenantId=${TENANT}`;
  const message = `/l/message/19%3AEXAMPLE_CHAT%40thread.v2/1234567890`;
  for (const path of [
    `${channel}&ngc=true`, `${channel}&ngc=true&allowXTenantAccess=true`,
    `${channel}&ngc=false&allowXTenantAccess=false`,
    `${message}?context=%7B%22contextType%22%3A%22chat%22%7D`,
  ]) {
    const input = { 'app-url': `msteams://teams.microsoft.com${path}`, 'web-url': `https://teams.microsoft.com${path}` };
    const hash = roundTrip(templateInput('teams', input));
    assert.equal(parseLink(hash)['app-url'], input['app-url']);
    assert.equal(templateInput('generic', input)['app-url'], input['app-url']);
  }
  for (const query of ['ngc=1', 'ngc=TRUE', 'ngc=', 'allowXTenantAccess=yes', 'ngc=true&ngc=false']) {
    assert.throws(() => validateLink({ 'app-url': `msteams://teams.microsoft.com${channel}&${query}` }));
  }
  for (const context of ['not json', 'null', '[]', '"chat"', '{}', '{"contextType":"channel"}', '{"contextType":"chat","message":"prefilled"}', '{"contextType":{"command":"run"}}']) {
    const value = `msteams://teams.microsoft.com${message}?context=${encodeURIComponent(context)}`;
    assert.throws(() => validateLink({ 'app-url': value }), undefined, context);
    assert.throws(() => parseLink(`#${new URLSearchParams({ 'app-url': value })}`), undefined, context);
  }
  assert.throws(() => validateLink({ 'app-url': `msteams://teams.microsoft.com${message}?context=%7B%22contextType%22%3A%22chat%22%7D&context=%7B%22contextType%22%3A%22chat%22%7D` }));
  assert.throws(() => validateLink({ 'app-url': `msteams://teams.microsoft.com${message}?context=%7B%22contextType%22%3A%22chat%22%7D&message=prefilled` }));
});

test('Figma keeps both verified web hostname aliases, including bare legacy links and web-only links', () => {
  for (const host of ['figma.com', 'www.figma.com']) {
    for (const path of ['/file/EXAMPLEFigmaFileKey1234', '/design/EXAMPLEFigmaFileKey1234/Example?node-id=1-2']) {
      const web = `https://${host}${path}`;
      const native = `figma://file/EXAMPLEFigmaFileKey1234${path.includes('node-id') ? '?node-id=1-2' : ''}`;
      roundTrip(templateInput('figma', { 'app-url': native, 'web-url': web }));
      assert.equal(templateInput('figma', { 'web-url': web })['web-url'], web);
    }
  }
  for (const web of ['https://evil.figma.com/file/EXAMPLEFigmaFileKey1234', 'https://figma.com/community/EXAMPLEFigmaFileKey1234', 'https://figma.com/file/OTHER_EXAMPLE', 'https://figma.com/file/EXAMPLEFigmaFileKey1234?node-id=9-9']) {
    assert.throws(() => templateInput('figma', { ...getTemplate('figma').example, 'web-url': web }), /same-item/);
  }
});
