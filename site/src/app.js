import { appName, createLink, parseLink } from './links.js';
import { TEMPLATES, getTemplate, templateInput, templateValues } from './templates.js';

const $ = id => document.getElementById(id);
const agentWhy = $('agent-why');
const homeTitle = document.title;
const generator = $('generator');
const launcher = $('launcher');
const form = $('link-form');
const generatorCard = document.querySelector('.generator-card');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const drafts = new Map();
let selectedTemplate = 'generic';
let cardAnimation;
let hopperFlight;
let homepageShown = false;

function resizeCard(update) {
  const before = generatorCard.getBoundingClientRect().height;
  cardAnimation?.cancel();
  cardAnimation = null;
  generatorCard.classList.remove('resizing');
  update();
  const after = generatorCard.getBoundingClientRect().height;
  if (!before || reducedMotion.matches || Math.abs(after - before) < 1) return;

  generatorCard.classList.add('resizing');
  const animation = generatorCard.animate(
    [{ height: `${before}px` }, { height: `${after}px` }],
    { duration: 280, easing: 'cubic-bezier(.2, .7, .2, 1)' },
  );
  cardAnimation = animation;
  const cleanup = () => {
    if (cardAnimation !== animation) return;
    cardAnimation = null;
    generatorCard.classList.remove('resizing');
  };
  animation.addEventListener('finish', cleanup, { once: true });
  animation.addEventListener('cancel', cleanup, { once: true });
}

window.addEventListener('resize', () => cardAnimation?.cancel());
reducedMotion.addEventListener('change', () => {
  cardAnimation?.cancel();
  hopperFlight?.cancel();
  generator.classList.remove('headline-drawing');
});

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
  const values = templateValues(template.id, drafts.get(template.id));
  $('template').value = template.id;
  for (const [key, field] of Object.entries(template.fields)) {
    const input = $(key === 'hint' ? 'hint-input' : key);
    input.disabled = !field.enabled;
    input.closest('.field').hidden = !field.enabled && !field.warning;
    input.placeholder = field.placeholder;
    $(`${key}-help`).textContent = field.help ?? '';
    $(`${key}-help`).hidden = !field.help;
    $(`${key}-optional`).hidden = !field.enabled;
    $(`${key}-warning-text`).textContent = field.warning ?? '';
    $(`${key}-warning`).hidden = !field.warning;
    input.setAttribute('aria-describedby', [
      field.help && `${key}-help`,
      field.enabled && `${key}-optional`,
      field.warning && `${key}-warning-text`,
    ].filter(Boolean).join(' '));
    input.value = values[key];
  }
  clearResult();
}

$('template').addEventListener('change', () => {
  drafts.set(selectedTemplate, Object.fromEntries(new FormData(form)));
  selectedTemplate = $('template').value;
  resizeCard(showTemplate);
});

$('use-example').addEventListener('click', () => {
  drafts.set(selectedTemplate, getTemplate(selectedTemplate).example);
  resizeCard(showTemplate);
});

function reset() {
  hopperFlight?.cancel();
  document.body.classList.remove('launch-mode');
  if ($('link-details').open) $('link-details').close();
  $('hint').textContent = '';
  $('hint-copy-status').classList.add('visually-hidden');
  $('hint-copy-status').textContent = '';
  $('copy-hint').setAttribute('aria-label', 'Copy hint');
  $('copy-hint-icon').toggleAttribute('hidden', false);
  $('copy-hint-done').toggleAttribute('hidden', true);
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
    generator.classList.toggle('headline-drawing', !homepageShown && !reducedMotion.matches);
    homepageShown = true;
    generator.hidden = false;
    document.title = homeTitle;
    return;
  }

  launcher.hidden = false;
  document.body.classList.add('launch-mode');
  document.title = 'Your next hop · App Hopper';
  $('launch-title').textContent = link['app-url'] ? `Opening ${appName(link['app-url'], link['app-name'])}…` : 'Your next hop.';
  $('launch-title').title = $('launch-title').textContent;
  $('launch-description').textContent = link['app-url']
    ? link['web-url'] ? 'No app opened? Tap below, or choose Open in Web.' : 'No app opened? Tap Open in App to try again.'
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
    $('generated-url').scrollLeft = 0;
  } catch (error) {
    $('result').hidden = true;
    $('form-error').textContent = error.message;
  }
});

form.addEventListener('input', event => {
  if (event.target !== $('template')) resizeCard(clearResult);
});

document.addEventListener('click', event => {
  if (agentWhy.open && !agentWhy.contains(event.target)) {
    const returnFocus = document.activeElement === document.body || agentWhy.contains(document.activeElement);
    agentWhy.open = false;
    if (returnFocus) agentWhy.querySelector('summary').focus();
  }
});
function closeAgentWhy() {
  agentWhy.open = false;
  agentWhy.querySelector('summary').focus();
}
$('close-agent-why').addEventListener('click', closeAgentWhy);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !agentWhy.open) return;
  event.preventDefault();
  closeAgentWhy();
});

$('show-details').addEventListener('click', () => $('link-details').showModal());
$('close-details').addEventListener('click', () => $('link-details').close());

$('copy-hint').addEventListener('click', async () => {
  const hint = $('hint').textContent;
  try {
    await navigator.clipboard.writeText(hint);
    if ($('hint').textContent !== hint) return;
    $('copy-hint').setAttribute('aria-label', 'Hint copied');
    $('copy-hint-icon').toggleAttribute('hidden', true);
    $('copy-hint-done').toggleAttribute('hidden', false);
    $('hint-copy-status').classList.add('visually-hidden');
    $('hint-copy-status').textContent = 'Hint copied.';
  } catch {
    if ($('hint').textContent !== hint) return;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($('hint'));
    selection.removeAllRanges();
    selection.addRange(range);
    $('hint-copy-status').classList.remove('visually-hidden');
    $('hint-copy-status').textContent = 'Clipboard access blocked. The hint is selected for manual copying.';
    $('hint').focus({ preventScroll: true });
  }
});

$('copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('generated-url').value);
    $('copy-status').textContent = 'Copied. Ready to share.';
  } catch {
    $('generated-url').focus();
    $('generated-url').select();
    $('copy-status').textContent = 'Clipboard blocked. Copy the selected link manually.';
  }
});

function hopAway(mark) {
  const hopper = mark.querySelector('.hopper');
  if (!hopper) return;

  // Move the actual hopper out of the tile so only a fresh page can launch it again.
  const flyer = mark.cloneNode(false);
  flyer.append(hopper);
  if (reducedMotion.matches || !flyer.animate) return;

  const { left, top, width, height } = mark.getBoundingClientRect();
  flyer.setAttribute('width', width);
  flyer.setAttribute('height', height);
  const travel = Math.min(360, (window.innerWidth - left - width) * .72);
  const pose = (progress, y, angle) =>
    `translate(${left + travel * progress}px, ${y}px) rotate(${angle}deg)`;
  flyer.classList.add('hopper-flight');
  document.body.append(flyer);
  const flight = flyer.animate([
    { transform: pose(0, top, 0), easing: 'ease-out' },
    { transform: pose(0, top + 4, -5) + ' scale(1.12, .7)', offset: .1, easing: 'ease-in' },
    { transform: pose(.08, top - 20, -25) + ' scale(.95, 1.1)', offset: .17 },
    { transform: pose(.23, -width * 1.5, -30), offset: .28 },
    { transform: pose(.4, -width * 1.5, 15), offset: .4, easing: 'cubic-bezier(.35, 0, .7, .35)' },
    { transform: pose(1, window.innerHeight + width, 375) },
  ], { duration: 1450, fill: 'forwards' });
  hopperFlight = flight;
  flight.onfinish = flight.oncancel = () => {
    flyer.remove();
    if (hopperFlight === flight) hopperFlight = null;
  };
}

const launchHop = $('launch-hop');
launchHop.addEventListener('click', () => {
  if (launchHop.getAttribute('aria-disabled') === 'true') return;
  hopAway(launchHop.querySelector('svg'));
  launchHop.setAttribute('aria-disabled', 'true');
});

for (const button of document.querySelectorAll('[data-home]')) {
  button.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (button.matches('.wordmark') && !generator.hidden) {
      hopAway(button.querySelector('.brand-mark'));
      return;
    }
    history.replaceState(null, '', window.location.pathname);
    render();
  });
}

window.addEventListener('hashchange', render);
showTemplate();
render();
