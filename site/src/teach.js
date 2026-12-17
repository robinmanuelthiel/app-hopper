import { SKILL_TEXT } from './skill-content.js';

const content = document.getElementById('skill-content');
const button = document.getElementById('copy-skill');
content.textContent = SKILL_TEXT;
button.disabled = false;
button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(SKILL_TEXT);
    document.getElementById('skill-status').textContent = 'Copied. Ready for your agent.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(content);
    selection.removeAllRanges();
    selection.addRange(range);
    document.getElementById('skill-status').textContent = 'Select and copy the skill below. Your browser blocked clipboard access.';
    document.getElementById('skill-source').focus();
  }
});
