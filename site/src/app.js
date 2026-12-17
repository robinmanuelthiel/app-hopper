import { appName, createLink, parseLink } from './links.js';
import { TEMPLATES, getTemplate, templateInput } from './templates.js';

const $ = id => document.getElementById(id);
const generator = $('generator');
const launcher = $('launcher');
const form = $('link-form');
const drafts = new Map();
let selectedTemplate = 'generic';

for (const template of TEMPLATES) {
  const option = document.createElement('option');
  option.value = template.id;
  option.textContent = template.name;
  $('template').append(option);
}

function clearResult() {
  $('result').hidden = true;
  $('generated-url').value = '';
  $('preview-link').removeAttribute('href');
  $('form-error').textContent = '';
}

function showTemplate() {
  const template = getTemplate(selectedTemplate);
  $('template').value = template.id;
  $('template-description').textContent = template.description;
  for (const [key, field] of Object.entries(template.fields)) {
    const input = $(key === 'hint' ? 'hint-input' : key);
    input.disabled = !field.enabled;
    input.placeholder = field.placeholder;
    $(key === 'app-url' ? 'app-help' : key === 'web-url' ? 'web-help' : 'hint-help').textContent = field.help ?? '';
    input.value = field.enabled ? drafts.get(template.id)?.[key] ?? '' : '';
  }
  clearResult();
}

$('template').addEventListener('change', () => {
  drafts.set(selectedTemplate, Object.fromEntries(new FormData(form)));
  selectedTemplate = $('template').value;
  showTemplate();
});

$('use-example').addEventListener('click', () => {
  drafts.set(selectedTemplate, getTemplate(selectedTemplate).example);
  showTemplate();
});

function reset() {
  document.body.classList.remove('launch-mode');
  if ($('link-details').open) $('link-details').close();
  generator.hidden = true;
  launcher.hidden = true;
  $('invalid').hidden = true;
  $('app-link').hidden = true;
  $('web-link').hidden = true;
  $('hint-panel').hidden = true;
  $('destination-panel').hidden = true;
  $('web-destination-panel').hidden = true;
  $('app-link').removeAttribute('href');
  $('web-link').removeAttribute('href');
}

function render() {
  reset();
  const requestedHash = window.location.hash;
  let link;
  try { link = parseLink(requestedHash); }
  catch (error) {
    $('invalid').hidden = false;
    $('invalid-message').textContent = error.message;
    document.title = 'Invalid link · App Hopper';
    return;
  }

  if (!link) {
    generator.hidden = false;
    document.title = 'App Hopper · One link. Into your app.';
    return;
  }

  launcher.hidden = false;
  document.body.classList.add('launch-mode');
  document.title = 'Your next hop · App Hopper';
  $('launch-title').textContent = link['app-url'] ? `Opening ${appName(link['app-url'])}…` : 'Your next hop.';
  $('launch-description').textContent = link['app-url']
    ? 'No app opened? Tap below, or try your usual browser.'
    : link['web-url'] ? 'Your browser destination is ready when you are.' : 'A little context to help you find your way.';

  if (link['app-url']) {
    $('app-link').href = link['app-url'];
    $('app-link').hidden = false;
    $('app-destination').textContent = link['app-url'];
    $('destination-panel').hidden = false;
  }
  if (link['web-url']) {
    $('web-link').href = link['web-url'];
    $('web-link').hidden = false;
    $('web-destination').textContent = link['web-url'];
    $('web-destination-panel').hidden = false;
  } else {
    $('web-destination-panel').hidden = true;
  }
  if (link.hint) {
    $('hint').textContent = link.hint;
    $('hint-panel').hidden = false;
  }

  // Give the fallback UI a chance to paint before leaving for an external app.
  if (link['app-url']) requestAnimationFrame(() => requestAnimationFrame(() => {
    if (window.location.hash === requestedHash && !launcher.hidden) {
      try { window.location.assign(link['app-url']); }
      catch { /* The visible retry and web links remain usable if launching is blocked. */ }
    }
  }));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  $('form-error').textContent = '';
  try {
    const value = createLink(window.location.href, templateInput(selectedTemplate, Object.fromEntries(new FormData(form))));
    $('generated-url').value = value;
    $('preview-link').href = value;
    $('result').hidden = false;
    $('copy-status').textContent = '';
    $('generated-url').focus();
    $('generated-url').select();
  } catch (error) {
    $('result').hidden = true;
    $('form-error').textContent = error.message;
  }
});

form.addEventListener('input', clearResult);

$('show-details').addEventListener('click', () => $('link-details').showModal());
$('close-details').addEventListener('click', () => $('link-details').close());

$('copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('generated-url').value);
    $('copy-status').textContent = 'Copied. Ready to share.';
  } catch {
    $('generated-url').focus();
    $('generated-url').select();
    $('copy-status').textContent = 'Select and copy the link above. Your browser blocked clipboard access.';
  }
});

for (const button of document.querySelectorAll('[data-home]')) {
  button.addEventListener('click', event => {
    event.preventDefault();
    history.replaceState(null, '', window.location.pathname);
    render();
  });
}

window.addEventListener('hashchange', render);
showTemplate();
render();
