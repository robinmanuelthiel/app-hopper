import { SKILL_TEXT } from './skill-content.js';

function bindCopy(buttonId, contentId, statusId, focusId = contentId) {
  const button = document.getElementById(buttonId);
  const content = document.getElementById(contentId);
  const status = document.getElementById(statusId);
  button.disabled = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(content.textContent);
      status.textContent = 'Copied. Ready for your agent.';
    } catch {
      document.getElementById(focusId).focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(content);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Clipboard access blocked. Copy the selected text manually.';
    }
  });
}

document.getElementById('skill-content').textContent = SKILL_TEXT;
bindCopy('copy-skill', 'skill-content', 'skill-status', 'skill-source');
bindCopy('copy-prompt', 'agent-prompt', 'prompt-status');
