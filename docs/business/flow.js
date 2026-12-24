/* Guided sandbox. Sample data only: nothing here moves money. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const root = document.body, box = $('#box'), turn = $('#turn'), plane = $('.plane');
  const steps = [...document.querySelectorAll('.steps button')];
  const s = { step: 0, pay: 'bill', at: 0, ok: false, done: [false, false, false] };

  // Sample bills, at a sample rate of ₹92.90. GST is 18% of the bill in rupees, before Speezy's charges.
  const ROWS = [['Acme Cloud', '2 Jan', '$20.00'], ['Northbeam AI', '5 Jan', '$240.00'], ['Pixelkit', '12 Jan', '$45.00'], ['Draftwell', '19 Jan', '$96.00']];
  const GST = [['Northbeam AI', '₹22,296.00', '₹4,013.28'], ['Draftwell', '₹8,918.40', '₹1,605.31'], ['Pixelkit', '₹4,180.50', '₹752.49'], ['Acme Cloud', '₹1,858.00', '₹334.44']];
  const head = (r) => `<div class="line"><span class="us">Northbeam AI, United States</span><span class="k">${r}</span></div>`;

  const VIEWS = {
    bill: () => ['Your turn: pay the bill the card couldn’t.', `${head('Demo')}
      <div><div class="big">$240.00</div><div class="warn">Company card declined</div></div>
      <ul class="list"><li><span>You pay, by UPI</span><span>₹22,768.20</span></li><li><span class="k">$240.00 at ₹92.90</span><span class="k">₹22,296.00</span></li><li><span class="k">Our charges, with GST on them</span><span class="k">₹472.20</span></li></ul>
      <button class="btn" data-do="upi">Pay with UPI</button>`],
    upi: () => ['Approve it, as you would in your UPI app.', `${head('Demo')}
      <div><div class="k">Approve in your UPI app</div><div class="big">₹22,768.20</div></div>
      <p class="lead" style="font-size:14px">If the payment doesn’t go through, you aren’t charged.</p>
      <div class="two"><button class="btn" data-do="approve">Approve</button><button class="btn ghost" data-do="bill">Decline</button></div>`],
    run: () => ['Watch it go through.', `${head('Demo')}
      <div><div class="k">Paying</div><div class="big">$240.00</div></div>
      <ul class="list">${['UPI payment approved', 'Paying Northbeam AI', '$240.00 received'].map((t, i) => `<li class="${i > s.at ? 'wait' : ''}"><span>${t}</span><span class="good">${i < s.at || s.at === 2 ? '✓' : i === s.at ? '…' : ''}</span></li>`).join('')}</ul>`],
    paid: () => ['It went through. Now look at what renews next.', `${head('Demo')}
      <div><div class="good">Demo payment complete</div><div class="big">$240.00</div><div class="k">No real money moved</div></div>
      <ul class="list"><li><span>You paid, by UPI</span><span>₹22,768.20</span></li><li><span>Northbeam AI received</span><span>$240.00</span></li><li><span>Subscription</span><span class="good">Active</span></li></ul>
      <div class="two"><button class="btn" data-do="go1">Next: renewals</button><button class="btn ghost" data-do="again">Try it again</button></div>`],
    renew: () => [s.ok ? 'Nothing is waiting on you. One thing left.' : 'Your turn: one renewal needs you.', `<div class="line"><span>Renewing in January</span><span class="k">Sample data</span></div>
      <ul class="list">${ROWS.map(([v, d, a]) => {
        const ask = v === 'Northbeam AI' && !s.ok;
        return `<li><span>${v}<small class="${ask ? 'warn' : ''}">${ask ? 'About ₹22,300, above the limit' : d + ', allowed'}</small></span><span>${ask ? `<button class="btn mini" data-do="allow" aria-label="Approve Northbeam AI">Approve</button>` : a}</span></li>`;
      }).join('')}</ul>
      ${s.ok ? '<button class="btn" data-do="go2">Next: paperwork</button>' : '<p class="plain">Card renewals above ₹15,000 need a fresh approval.</p>'}`],
    gst: () => ['That’s the demo. Now tell us about yours.', `<div class="line"><span>December, for your CA</span><span class="k">Sample data</span></div>
      <div><div class="big">₹6,705.52</div><div class="k">18% GST you pay on foreign software, then claim back if you’re eligible</div></div>
      <ul class="list">${GST.map(([v, b, g]) => `<li><span>${v}<small>${b}</small></span><span>${g}</span></li>`).join('')}</ul>
      <p class="plain">Drafts for your CA to check. Not tax advice.</p>
      <button class="btn" data-do="tell">Tell us what goes wrong for you</button>`],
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
  let timer;
  function run() {
    clearTimeout(timer);
    s.pay = 'run'; s.at = 0;
    const next = () => {
      if (s.at === 2) { s.pay = 'paid'; if (s.step === 0) draw(true); return; }
      s.at++;
      if (s.at === 1) s.done[0] = true; // the route on the map completes while the vendor is being paid
      if (s.step === 0) draw(false);
      timer = setTimeout(next, s.at === 2 ? 1100 : 1700);
    };
    draw(false);
    timer = setTimeout(next, 900);
  }
  const go = (i) => {
    s.step = i; if (i === 2) s.done[2] = true; draw(true);
    if (box.getBoundingClientRect().top < 61) $('#try').scrollIntoView();
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    const d = b.dataset.do;
    if (d === 'upi') s.pay = 'upi';
    else if (d === 'bill') s.pay = 'bill';
    else if (d === 'approve') return run();
    else if (d === 'again') return restart(0);
    else if (d === 'allow') { s.ok = true; s.done[1] = true; }
    else if (d === 'tell') return $('#tell').scrollIntoView();
    else return go(+d.slice(2));
    draw(true);
  });
  // Clicking a step starts it again from the beginning.
  function restart(i) {
    clearTimeout(timer);
    s.done[i] = false;
    if (i === 0) s.pay = 'bill';
    if (i === 1) s.ok = false;
    go(i);
  }
  steps.forEach((b, i) => b.addEventListener('click', () => restart(i)));

  // The map answers to where you are on the page and what you have done.
  let scene = 'problem';
  // Both countries stay in view at every step.
  const CAM = { problem: [0, -5, 1, 1], pay: [0, -11, 1, 1], renew: [0, -11, 1, 0.9], gst: [0, -11, 1, 0.7], tell: [0, -5, 1, 1] };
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
