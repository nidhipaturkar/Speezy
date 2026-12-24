/* Failed payment form. Answers go to a private Google Sheet through an Apps Script web app. */
(() => {
  'use strict';
  // The Apps Script web app address (ends in /exec). While this is empty, the form offers email instead.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwLsBmIM9k_deCYiCPROfewVxuX8Ut5JA6K1ETaTrLLb5pdTtbjc7xEcYi8YBrC2-xVnQ/exec';
  const EMAIL = 'nidhi.speezyglobal@gmail.com';

  const form = document.getElementById('form');
  const err = document.getElementById('err');
  const button = document.getElementById('submit');
  const otherField = document.getElementById('otherField');
  const LABELS = { tool: 'Tool', when: 'When it failed', often: 'How often', why: 'What it said', did: 'What we did instead', fee: 'Fee we would pay', pilot: 'Pilot', amount: 'Amount (USD)', company: 'Company', early: 'Not registered yet', email: 'Email', more: 'Anything else' };

  form.addEventListener('change', (e) => {
    if (e.target.name === 'tool') otherField.hidden = e.target.value !== 'Another tool';
  });

  function answers() {
    const d = new FormData(form);
    const get = (k) => String(d.get(k) || '').trim();
    const out = {};
    for (const k of Object.keys(LABELS)) out[k] = get(k);
    if (out.tool === 'Another tool' && get('otherTool')) out.tool = 'Other: ' + get('otherTool');
    out.website = get('website');
    return out;
  }

  function problem(text, field) {
    err.textContent = text;
    const el = field && form.querySelector(`[name="${field}"]`);
    if (el) el.focus();
  }

  function offerEmail(a, lead) {
    if (!EMAIL) { err.textContent = lead; return; }
    const body = Object.keys(LABELS).map((k) => `${LABELS[k]}: ${a[k] || 'Not answered'}`).join('\n');
    const link = document.createElement('a');
    link.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Failed payment report')}&body=${encodeURIComponent(body)}`;
    link.textContent = 'Email your answers instead';
    err.replaceChildren(document.createTextNode(lead + ' '), link);
  }

  function finish(a) {
    const joined = a.pilot.startsWith('Yes');
    document.getElementById('doneTitle').textContent = joined ? "You're on the pilot list" : 'Thanks for telling us';
    document.getElementById('doneText').textContent = a.pilot === 'Yes, and request a call'
      ? `We'll email ${a.email} a link to pick a time for a 20-minute call. Keep the decline message handy.`
      : joined ? `We'll email ${a.email} with the next step.` : 'Your report helps us understand why these payments fail.';
    form.hidden = true;
    document.querySelector('.intro').hidden = true;
    const done = document.getElementById('done');
    done.hidden = false;
    done.focus();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const a = answers();
    if (!a.tool) return problem('Choose the tool that failed.', 'tool');
    if (!/^\S+@\S+\.\S+$/.test(a.email)) return problem('Add an email so we can reply.', 'email');
    if (!ENDPOINT) return offerEmail(a, "This form can't save answers yet.");
    button.disabled = true;
    button.textContent = 'Sending…';
    try {
      // Sent as plain text so the browser makes a simple request, which Apps Script accepts.
      const res = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(a) });
      const out = await res.json();
      if (!out.ok) throw new Error('not saved');
      finish(a); // only after the Sheet confirms it saved the row
    } catch {
      offerEmail(a, "Your report didn't go through. Please try again, or:");
    } finally {
      button.disabled = false;
      button.textContent = 'Send report';
    }
  });
})();
