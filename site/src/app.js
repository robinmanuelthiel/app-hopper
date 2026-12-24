import { APP_TARGETS, appName, createLink, detectPlatform, hasAppUrl, parseLink, selectAppUrl } from './links.js';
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
  if (!before || reducedMotion.matches || document.documentElement.classList.contains('still') || Math.abs(after - before) < 1) return;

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

window.addEventListener('resize', () => {
  cardAnimation?.cancel();
  finishPlatformAnimation();
  cancelPlatformInsertion();
});
reducedMotion.addEventListener('change', () => {
  cardAnimation?.cancel();
  finishPlatformAnimation();
  cancelPlatformInsertion();
  hopperFlight?.cancel();
  generator.classList.remove('headline-drawing');
});

for (const template of TEMPLATES) {
  const option = document.createElement('option');
  option.value = template.id;
  option.textContent = template.name;
  $('template').append(option);
}

const platformOptions = $('platform-options');
const platformSummary = platformOptions.querySelector('summary');
const platformContent = platformOptions.querySelector('.platform-content');
const platformRows = $('platform-fields');
const platformPicker = $('platform-picker');
const platformPickerWrap = $('platform-picker-wrap');
const platformTiming = { duration: 240, easing: 'cubic-bezier(.2, .7, .2, 1)' };
let platformAnimation;
let platformInsertion;

function platformMotionAllowed() {
  return !reducedMotion.matches && !document.documentElement.classList.contains('still');
}

function setPlatformOpen(open, animate = false) {
  const before = animate ? platformOptions.getBoundingClientRect().height : 0;
  platformAnimation?.cancel();
  platformAnimation = null;
  platformOptions.classList.remove('platform-animating', 'platform-closing');
  platformContent.inert = false;
  platformOptions.open = open;
  if (!before || !platformMotionAllowed()) return;

  const after = platformOptions.getBoundingClientRect().height;
  if (Math.abs(after - before) < 1) return;
  // Keep the native details content visible until the closing animation ends.
  platformOptions.open = true;
  platformOptions.classList.add('platform-animating');
  platformOptions.classList.toggle('platform-closing', !open);
  platformContent.inert = !open;
  const animation = platformOptions.animate(
    [{ height: `${before}px` }, { height: `${after}px` }],
    { ...platformTiming, fill: 'both' },
  );
  platformAnimation = animation;
  animation.addEventListener('finish', () => {
    if (platformAnimation === animation) setPlatformOpen(open);
  }, { once: true });
}

function finishPlatformAnimation() {
  if (platformAnimation) setPlatformOpen(!platformOptions.classList.contains('platform-closing'));
}

platformSummary.addEventListener('click', event => {
  event.preventDefault();
  setPlatformOpen(!platformOptions.open || platformOptions.classList.contains('platform-closing'), true);
});

function cancelPlatformInsertion() {
  platformInsertion?.cancel();
  platformInsertion = null;
  platformRows.classList.remove('platform-inserting');
}

function updatePlatformPicker() {
  const available = Object.entries(APP_TARGETS).filter(([target]) => !$('app-url-' + target));
  // Keep the reset option selectable so native iOS pickers don't default to Windows.
  const prompt = new Option('+ Add a platform', '', true, true);
  platformPicker.replaceChildren(prompt, ...available.map(([target, name]) => new Option(name, target)));
  platformPicker.value = '';
  platformPickerWrap.hidden = !available.length;
  $('platform-count').textContent = platformRows.childElementCount;
  $('platform-count').hidden = !platformRows.childElementCount;
}

function addPlatform(target, value = '') {
  const key = `app-url-${target}`;
  const name = APP_TARGETS[target];
  const field = document.createElement('div');
  field.className = 'platform-field';
  const heading = document.createElement('div');
  heading.className = 'platform-field-heading';
  const label = document.createElement('label');
  label.htmlFor = key;
  label.textContent = name;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'platform-remove';
  remove.textContent = 'Remove';
  remove.setAttribute('aria-label', `Remove ${name} app link`);
  remove.addEventListener('click', () => {
    cancelPlatformInsertion();
    resizeCard(() => {
      field.remove();
      updatePlatformPicker();
      clearResult();
    });
    platformPicker.focus();
  });
  const input = document.createElement('input');
  input.id = key;
  input.name = key;
  input.type = 'text';
  input.value = value;
  input.placeholder = getTemplate(selectedTemplate).example?.[key] ?? 'myapp://open/item/123';
  input.setAttribute('aria-describedby', 'platform-help');
  input.inputMode = 'url';
  input.spellcheck = false;
  input.autocapitalize = 'off';
  heading.append(label, remove);
  field.append(heading, input);
  platformRows.append(field);
  return input;
}

platformPicker.addEventListener('change', () => {
  const target = platformPicker.value;
  if (!Object.hasOwn(APP_TARGETS, target) || $('app-url-' + target)) return;
  let before = platformRows.getBoundingClientRect().height;
  const pickerSpace = platformPickerWrap.getBoundingClientRect().height + parseFloat(getComputedStyle(platformPickerWrap).marginTop);
  cancelPlatformInsertion();
  const input = addPlatform(target);
  updatePlatformPicker();
  if (platformPickerWrap.hidden) before += pickerSpace;
  const after = platformRows.getBoundingClientRect().height;
  if (!platformMotionAllowed() || Math.abs(after - before) < 1) {
    input.focus();
    return;
  }

  platformRows.classList.add('platform-inserting');
  const animation = platformRows.animate(
    [{ height: `${before}px` }, { height: `${after}px` }],
    platformTiming,
  );
  platformInsertion = animation;
  input.focus({ preventScroll: true });
  animation.addEventListener('finish', () => {
    if (platformInsertion !== animation) return;
    cancelPlatformInsertion();
    if (document.activeElement === input && platformOptions.open && !platformContent.inert) {
      input.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, { once: true });
});

function clearResult() {
  form.hidden = false;
  $('result').hidden = true;
  $('generated-url').value = '';
  $('preview-link').removeAttribute('href');
  $('form-error').textContent = '';
}

function showTemplate() {
  cancelPlatformInsertion();
  const template = getTemplate(selectedTemplate);
  const draft = drafts.get(template.id);
  const values = templateValues(template.id, draft);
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
  platformRows.replaceChildren();
  for (const target of Object.keys(APP_TARGETS)) {
    const key = `app-url-${target}`;
    if (Object.hasOwn(values, key)) addPlatform(target, values[key]);
  }
  setPlatformOpen(!!platformRows.childElementCount);
  updatePlatformPicker();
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
  $('launch-card').hidden = true;
  $('app-destinations').replaceChildren();
  $('app-destinations').hidden = true;
  $('web-destination-panel').hidden = true;
  $('app-link').removeAttribute('href');
  $('web-link').removeAttribute('href');
}

function render() {
  reset();
  const requestedHash = window.location.hash;
  let link;
  try { link = requestedHash === '#chat-demo' ? null : parseLink(requestedHash); }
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
    if (requestedHash === '#chat-demo') {
      requestAnimationFrame(() => {
        if (window.location.hash === requestedHash) $('chat-demo').scrollIntoView({ block: 'nearest' });
      });
    }
    return;
  }

  const hasNative = hasAppUrl(link);
  const appUrl = selectAppUrl(link, detectPlatform(navigator));
  if (!hasNative && link['web-url']) {
    window.location.replace(link['web-url']);
    return;
  }

  launcher.hidden = false;
  document.body.classList.add('launch-mode');
  document.title = 'Your next hop · App Hopper';
  $('launch-title').textContent = appUrl ? `Opening ${appName(appUrl, link['app-name'])}…` : 'Your next hop.';
  $('launch-title').title = $('launch-title').textContent;
  $('launch-description').textContent = appUrl
    ? link['web-url'] ? 'No app opened? Tap below, or choose Open in Web.' : 'No app opened? Tap Open in App to try again.'
    : hasNative ? 'This link has no app destination for your device.' : 'A little context to help you find your way.';

  if (appUrl) {
    $('app-link').href = appUrl;
    $('app-link').hidden = false;
  }
  for (const [key, name] of [['app-url', 'App destination'], ...Object.entries(APP_TARGETS).map(([target, name]) => [`app-url-${target}`, name])]) {
    if (!link[key]) continue;
    const entry = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = name;
    const value = document.createElement('p');
    value.textContent = link[key];
    entry.className = 'destination';
    entry.append(heading, value);
    $('app-destinations').append(entry);
    $('app-destinations').hidden = false;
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
  $('launch-card').hidden = !(appUrl || link['web-url'] || link.hint);

  // Give the fallback UI a chance to paint before leaving for an external app.
  if (appUrl) requestAnimationFrame(() => requestAnimationFrame(() => {
    if (window.location.hash === requestedHash && !launcher.hidden) {
      try { window.location.assign(appUrl); }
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
    form.hidden = true;
    $('result').hidden = false;
    $('copy-status').textContent = '';
    $('generated-url').focus({preventScroll: true});
    $('generated-url').select();
    $('generated-url').scrollLeft = 0;
  } catch (error) {
    $('result').hidden = true;
    $('form-error').textContent = error.message;
  }
});

$('edit-link').addEventListener('click', () => {
  clearResult();
  $('template').focus({ preventScroll: true });
});

form.addEventListener('input', event => {
  if (event.target !== $('template') && event.target !== platformPicker) resizeCard(clearResult);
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
  if (reducedMotion.matches || document.documentElement.classList.contains('still') || hopperFlight) return;
  const hopper = mark.querySelector('.hopper');
  if (!hopper || !mark.animate) return;

  const rect = mark.getBoundingClientRect();
  const style = getComputedStyle(mark);
  const width = parseFloat(style.width);
  const height = parseFloat(style.height);
  const left = rect.left + (rect.width - width) / 2;
  const top = rect.top + (rect.height - height) / 2;
  const tilt = style.transform === 'none' ? '' : ' ' + style.transform;
  const travel = Math.min(360, (window.innerWidth - left - width) * .72);
  const pose = (x, y) => `translate(${left + x}px, ${top + y}px)`;

  // Keep the tile in place and start the foreground sprite at the exact same pose.
  const flyer = mark.cloneNode(false);
  flyer.setAttribute('class', 'hopper-flight');
  flyer.setAttribute('width', width);
  flyer.setAttribute('height', height);
  flyer.append(hopper);
  document.body.append(flyer);
  const flight = flyer.animate([
    { transform: pose(0, 0) + tilt + ' scale(1, 1)', easing: 'ease-out' },
    { transform: pose(0, height * .15) + tilt + ' scale(1.1, .64)', offset: .17, easing: 'ease-in' },
    { transform: pose(travel * .05, -height * .32) + ' rotate(-22deg) scale(.93, 1.08)', offset: .24, easing: 'ease-out' },
    { transform: pose(travel * .36, -Math.min(top + height * .16, height * 1.7)) + ' rotate(9deg)', offset: .47, easing: 'ease-in' },
    { transform: pose(travel, window.innerHeight - top + height) + ' rotate(375deg)' },
  ], { duration: 1450, fill: 'forwards' });
  hopperFlight = flight;
  flight.onfinish = () => {
    flyer.remove();
    hopperFlight = null;
  };
  flight.oncancel = () => {
    mark.append(hopper);
    flyer.remove();
    hopperFlight = null;
    mark.closest('button')?.removeAttribute('aria-disabled');
  };
  return flight;
}

const launchHop = $('launch-hop');
launchHop.addEventListener('click', () => {
  if (hopAway(launchHop.querySelector('svg'))) launchHop.setAttribute('aria-disabled', 'true');
});

for (const button of document.querySelectorAll('[data-home]')) {
  button.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (button.matches('.wordmark') && !generator.hidden) {
      hopAway(button.querySelector('.brand-mark'));
      return;
    }
    history.replaceState(history.state, '', window.location.pathname + window.location.search);
    render();
  });
}

window.addEventListener('hashchange', render);
showTemplate();
render();

const comparison = $('chat-demo');
const comparisonFlow = comparison.querySelector('.comparison-flow');
const comparisonBefore = comparison.querySelector('.comparison-before');
const comparisonAfter = comparison.querySelector('.comparison-after');
const comparisonLinkEnd = comparisonBefore.querySelector('[data-comparison-link-end]');
const comparisonReveal = comparisonAfter.querySelector('.comparison-reveal');

function alignComparison() {
  if (!comparisonLinkEnd.offsetHeight) return;
  // Measure the last link's line before rotation, with clearance for the tilted edges.
  const coverStart = comparisonLinkEnd.offsetTop + comparisonLinkEnd.offsetHeight + 14;
  comparisonFlow.style.setProperty('--comparison-cover-start', `${coverStart}px`);
  comparisonFlow.classList.add('comparison-stacked');
}

alignComparison();
if ('ResizeObserver' in window) new ResizeObserver(alignComparison).observe(comparisonBefore);
document.fonts?.ready.then(alignComparison);

let comparisonDrag;

function resetComparison() {
  comparisonDrag = null;
  comparisonAfter.classList.remove('comparison-dragging');
  comparisonAfter.style.removeProperty('translate');
  comparisonReveal.setAttribute('aria-pressed', 'false');
}

comparisonAfter.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
  const [, x = 0, y = 0] = getComputedStyle(comparisonAfter).translate.match(/^(-?[\d.]+)px(?: (-?[\d.]+)px)?/) ?? [];
  comparisonDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, offsetX: Number(x), offsetY: Number(y), moved: false };
  comparisonAfter.setPointerCapture(event.pointerId);
});

comparisonAfter.addEventListener('pointermove', event => {
  const drag = comparisonDrag;
  if (event.pointerId !== drag?.id) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(x, y) < 5) return;
  drag.moved = true;
  comparisonAfter.classList.add('comparison-dragging');
  comparisonAfter.style.translate = `${x + drag.offsetX}px ${y + drag.offsetY}px`;
});

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  comparisonAfter.addEventListener(type, event => {
    if (event.pointerId !== comparisonDrag?.id) return;
    const { moved } = comparisonDrag;
    comparisonDrag = null;
    if (!moved) return;
    resetComparison();
  });
}

comparisonReveal.addEventListener('click', () => {
  if (comparisonReveal.getAttribute('aria-pressed') === 'true') {
    resetComparison();
    return;
  }
  const offset = comparisonBefore.getBoundingClientRect().bottom - comparisonAfter.getBoundingClientRect().top + 10;
  comparisonAfter.style.translate = `0 ${Math.max(0, offset)}px`;
  comparisonReveal.setAttribute('aria-pressed', 'true');
});

comparisonAfter.addEventListener('keydown', event => {
  if (event.key === 'Escape') resetComparison();
});
window.addEventListener('blur', () => {
  if (comparisonDrag?.moved) resetComparison();
});
comparisonAfter.classList.add('comparison-draggable');
comparisonReveal.hidden = false;

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const threshold = 0.4;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < threshold) return;
    comparison.classList.remove('comparison-waiting');
    comparison.classList.add('comparison-playing');
    observer.disconnect();
  }, { threshold });

  comparison.classList.add('comparison-waiting');
  observer.observe(comparisonBefore);
}
