/* Guided sandbox. Sample data only: nothing here moves money. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const root = document.body, box = $('#box'), turn = $('#turn'), plane = $('.plane');
  const steps = [...document.querySelectorAll('.steps button')];
  const s = { step: 0, pay: 'bill', ok: false, done: [false, false, false] };

  const ROWS = [['Acme Cloud', '2 Jan', '₹1,848.00'], ['Northbeam AI', '5 Jan', '₹22,176.00'], ['Pixelkit', '12 Jan', '₹4,158.00'], ['Draftwell', '19 Jan', '₹8,870.40']];
  const GST = [['Northbeam AI', '₹22,176.00', '₹3,991.68'], ['Draftwell', '₹8,870.40', '₹1,596.67'], ['Pixelkit', '₹4,158.00', '₹748.44'], ['Acme Cloud', '₹1,848.00', '₹332.64']];
  const head = (r) => `<div class="line"><span class="us">Northbeam AI, United States</span><span class="k">${r}</span></div>`;

  const VIEWS = {
    bill: () => ['Your turn: pay the bill the card couldn’t.', `${head('Sandbox')}
      <div><div class="big">$240.00</div><div class="warn">Company card declined</div></div>
      <ul class="list"><li><span>You pay, by UPI</span><span>₹22,645.90</span></li><li><span class="k">Bill at ₹92.40</span><span class="k">₹22,176.00</span></li><li><span class="k">Margin, route fee and GST</span><span class="k">₹469.90</span></li></ul>
      <button class="btn" data-do="upi">Pay with UPI</button>`],
    upi: () => ['Approve it, as you would in your UPI app.', `${head('Sandbox')}
      <div><div class="k">Approve in your UPI app</div><div class="big">₹22,645.90</div></div>
      <p class="lead" style="font-size:14px">Your money is held first. It’s taken only when Northbeam AI’s charge goes through.</p>
      <div class="two"><button class="btn" data-do="approve">Approve</button><button class="btn ghost" data-do="bill">Decline</button></div>`],
    paid: () => ['It went through. Now look at what renews next.', `${head('Sandbox')}
      <div><div class="good">Sandbox payment complete</div><div class="big">$240.00</div><div class="k">No real money moved</div></div>
      <ul class="list"><li><span>Money held from your UPI</span><span class="good">✓</span></li><li><span>Card made for Northbeam AI only</span><span class="good">✓</span></li><li><span>Charge matched, held money taken</span><span class="good">✓</span></li></ul>
      <button class="btn" data-do="go1">Next: renewals</button>`],
    renew: () => [s.ok ? 'Nothing is waiting on you. One thing left.' : 'Your turn: one renewal needs you.', `<div class="line"><span>Renewing in January</span><span class="k">Sample data</span></div>
      <ul class="list">${ROWS.map(([v, d, a]) => {
        const ask = v === 'Northbeam AI' && !s.ok;
        return `<li><span>${v}<small class="${ask ? 'warn' : ''}">${ask ? 'Above ₹15,000, needs approval' : d + ', allowed'}</small></span><span>${ask ? `<button class="btn mini" data-do="allow" aria-label="Approve Northbeam AI">Approve</button>` : a}</span></li>`;
      }).join('')}</ul>
      ${s.ok ? '<button class="btn" data-do="go2">Next: paperwork</button>' : '<p class="plain">Card renewals above ₹15,000 need a fresh approval.</p>'}`],
    gst: () => ['Each payment drafts its own GST entry.', `<div class="line"><span>December, for your CA</span><span class="k">Sample data</span></div>
      <div><div class="big">₹6,669.43</div><div class="k">GST to claim, if you’re eligible</div></div>
      <ul class="list">${GST.map(([v, b, g]) => `<li><span>${v}<small>${b}</small></span><span>${g}</span></li>`).join('')}</ul>
      <p class="plain">Drafts for your CA to check. Not tax advice.</p>
      <button class="btn" data-do="tell">Next: tell us what goes wrong</button>`],
  };

  function draw(focus) {
    const view = s.step === 0 ? s.pay : s.step === 1 ? 'renew' : 'gst';
    const [say, html] = VIEWS[view]();
    turn.textContent = say; box.innerHTML = html;
    steps.forEach((b, i) => {
      b.classList.toggle('did', s.done[i] && i !== s.step);
      if (i === s.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.querySelector('i').textContent = s.done[i] && i !== s.step ? '✓' : i + 1;
    });
    if (s.done[0]) root.dataset.paid = ''; else delete root.dataset.paid;
    camera();
    if (focus) { const f = box.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  }
  const go = (i) => { s.step = i; if (i === 2) s.done[2] = true; draw(true); };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    const d = b.dataset.do;
    if (d === 'upi') s.pay = 'upi';
    else if (d === 'bill') s.pay = 'bill';
    else if (d === 'approve') { s.pay = 'paid'; s.done[0] = true; }
    else if (d === 'allow') { s.ok = true; s.done[1] = true; }
    else if (d === 'tell') return $('#tell').scrollIntoView();
    else return go(+d.slice(2));
    draw(true);
  });
  steps.forEach((b, i) => b.addEventListener('click', () => go(i)));

  // The map answers to where you are on the page and what you have done.
  let scene = 'problem';
  const CAM = { problem: [0, -5, 1, 1], pay: [-3, -15, 1, 1], renew: [-20, -13, 1.9, 0.9], gst: [-3, -15, 1, 0.5], tell: [0, -5, 1, 1] };
  function camera() {
    const key = scene === 'try' ? ['pay', 'renew', 'gst'][s.step] : scene;
    const [x, y, z, o] = CAM[key];
    root.classList.toggle('trying', scene === 'try');
    plane.style.cssText = `--x:${x}%;--y:${y}%;--z:${z};--o:${o}`;
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { scene = e.target.dataset.scene; camera(); } }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('[data-scene]').forEach((el) => io.observe(el));

  // Money moving along the finished route.
  const route = $('.arc.ok'), dots = [...document.querySelectorAll('.pulse')], len = route.getTotalLength();
  const lift = matchMedia('(max-width: 860px)').matches ? 32 : 18;
  const at = route.getPointAtLength(len * 0.46);
  $('.stop').setAttribute('cx', at.x); $('.stop').setAttribute('cy', at.y);
  $('.no').setAttribute('x', at.x); $('.no').setAttribute('y', at.y - lift);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    (function tick(t) {
      if (root.dataset.paid !== undefined) dots.forEach((d, i) => { const p = route.getPointAtLength(((t / 5200 + i / dots.length) % 1) * len); d.setAttribute('cx', p.x); d.setAttribute('cy', p.y); });
      requestAnimationFrame(tick);
    })(0);
  }
  draw(false);
})();
