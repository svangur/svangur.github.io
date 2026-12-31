// Recipe page: servings, ticks and the cooking view.
(function () {
  var main = document.querySelector('.recipe'), $ = function (s, r) { return (r || main).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || main).querySelectorAll(s)); };
  var base = +main.dataset.servings || 1, KEY = 'cook:' + main.dataset.slug;

  // Ticks, servings and the step you are on are kept for 12 hours.
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  if (!saved.at || Date.now() - saved.at > 432e5) saved = {};
  var sv = saved.sv || base, ticks = saved.ticks || {}, step = saved.step || 0;
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), sv: sv, ticks: ticks, step: step })); } catch (e) {} }

  // Amounts
  var FR = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
  function parse(s) {
    var m = s.match(/^(\d+)\/(\d+)$/); if (m) return m[1] / m[2];
    var f = FR[s.slice(-1)]; return f ? (parseFloat(s) || 0) + f : parseFloat(s.replace(',', '.'));
  }
  function show(x, weight) {
    if (weight) return x >= 5 ? String(Math.round(x)) : String(Math.round(x * 10) / 10);
    if (x >= 20) return String(Math.round(x));
    var w = Math.floor(x), r = x - w, best = '', d = r;
    if (1 - r < d) { d = 1 - r; best = '+'; }
    Object.keys(FR).forEach(function (k) { if (Math.abs(FR[k] - r) < d - .001) { d = Math.abs(FR[k] - r); best = k; } });
    if (best === '+') { w++; best = ''; }
    return !w && !best ? '¼' : (w || '') + best;
  }
  var NUM = /\d+\/\d+|\d+(?:[.,]\d+)?[½¼¾⅓⅔]?|[½¼¾⅓⅔]/g;
  function scale(s, weight, half) { return s.replace(NUM, function (n) { var x = parse(n) * sv / base; return show(half && x > 2 ? Math.round(x * 2) / 2 : x, weight); }); }
  function draw() {
    var same = sv === base;
    $$('[data-q]', document).forEach(function (e) { e.textContent = same ? e.dataset.q : scale(e.dataset.q, /^(g|ml)$/.test(e.dataset.u)); });
    // "100 g á mann", "12%" and "6/9" stay the same however many you cook for.
    $$('[data-hint]', document).forEach(function (e) { var h = e.dataset.hint; e.textContent = same || /mann|person|%|\d\d\/\d\d/.test(h) ? h : scale(h, /^\d+ (g|ml)$/.test(h), true); });
    $$('[data-sg]', document).forEach(function (e) { var q = $('[data-q]', e.parentNode); e.textContent = parse(q.dataset.q) * sv / base > 1 ? e.dataset.pl : e.dataset.sg; });
    $$('[data-svn]', document).forEach(function (e) { e.textContent = show(sv); });
    $$('[data-svw]').forEach(function (e) { e.textContent = sv === 1 ? 'serving' : 'servings'; });
    $$('[data-sv="-1"]').forEach(function (b) { b.disabled = sv <= 1 && base > 1 || sv <= .5; });
    $('#scaled').hidden = same;
    $$('[data-tick]', document).forEach(function (c) { c.checked = !!ticks[c.dataset.tick]; });
  }
  $$('.stepper').forEach(function (s) { s.hidden = false; });

  // Cooking view
  var dlg = $('#cook'), steps = [], lock = null, timers = [], tick = 0, audio = null;
  if (dlg) {
    $$('.steps li').forEach(function (li) {
      if (li.parentNode.closest('li')) return;
      var h = li.parentNode.previousElementSibling; while (h && h.tagName !== 'H3') h = h.previousElementSibling;
      var p = $('p', li), t = (p || li).textContent.trim();
      var secs = 0, re = /(\d+(?:[.,]\d+)?)(?:\s*-\s*(\d+(?:[.,]\d+)?))?\s*(?:mín|min)(?:utes?|s)?\b(?:\s+and\s+(\d+)\s+sec)?/gi, m;
      while ((m = re.exec(t))) secs = Math.max(secs, Math.round(parseFloat((m[2] || m[1]).replace(',', '.')) * 60) + (+m[3] || 0));
      steps.push({ html: p ? p.innerHTML : t, secs: secs, name: h ? h.textContent : '', imgs: $$('img', li) });
    });
    if (step >= steps.length) step = 0;
    var dots = $('.dots', dlg);
    steps.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Step ' + (i + 1)); b.innerHTML = '<i></i>';
      b.addEventListener('click', function () { go(i); }); dots.appendChild(b);
    });
    $$('[data-cook]').forEach(function (b) { b.hidden = false; b.addEventListener('click', open); });
    $('.dock').hidden = false;
  }
  function clock(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function name(s) { return s % 60 ? clock(s) : s / 60; }
  function go(i) {
    step = Math.max(0, Math.min(steps.length - 1, i)); var s = steps[step];
    $('.cmain', dlg).classList.toggle('solo', !s.imgs.length); $('.cmain', dlg).scrollTop = 0;
    var box = $('.cimgs', dlg); box.hidden = !s.imgs.length; box.textContent = '';
    s.imgs.slice(0, 2).forEach(function (im) { var c = im.cloneNode(); c.loading = 'eager'; c.sizes = '(min-width:860px) 48vw, 100vw'; box.appendChild(c); });
    $('.csec', dlg).textContent = (s.name ? s.name + ', step ' : 'Step ') + (step + 1) + ' of ' + steps.length;
    $('.ctext p', dlg).innerHTML = s.html;
    var t = $('.timer', dlg); t.hidden = !s.secs || timers.some(function (x) { return x.step === step; }); $('span', t).textContent = 'Start ' + name(s.secs) + ' min timer';
    $$('.dots button', dlg).forEach(function (b, j) { b.className = 'dot' + (j === step ? ' on' : j < step ? ' past' : ''); if (j === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    $('.cprev', dlg).disabled = !step; $('.cnext span', dlg).textContent = step === steps.length - 1 ? 'Done' : 'Next';
    save();
  }
  // Keep the screen on while cooking. Not every browser can; then nothing happens.
  function awake() { if (dlg.open && 'wakeLock' in navigator) navigator.wakeLock.request('screen').then(function (l) { if (dlg.open) lock = l; else l.release(); }).catch(function () {}); }
  document.addEventListener('visibilitychange', function () { if (dlg && !document.hidden) { awake(); if (timers.length) beat(); } });
  function open() { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; go(step); awake(); }
  function after() { document.documentElement.style.overflow = ''; if (lock) { lock.release().catch(function () {}); lock = null; } drawer(false); }
  function shut() { dlg.close(); after(); }
  if (dlg) dlg.addEventListener('close', after); // the Escape key and the phone's back gesture

  // Timers keep running when you move on to another step.
  function beep() {
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    if (!audio) return;
    [0, .3, .6].forEach(function (d) { var o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audio.destination); g.gain.setValueAtTime(.25, audio.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d + .25); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + .26); });
  }
  function beat() {
    timers.forEach(function (t) {
      var left = Math.max(0, Math.ceil((t.end - Date.now()) / 1000));
      if (!left && !t.done) { t.done = 1; t.el.classList.add('done'); beep(); }
      t.el.textContent = (t.done ? 'Time is up' : clock(left)) + ', step ' + (t.step + 1);
      t.el.setAttribute('aria-label', t.done ? 'Timer for step ' + (t.step + 1) + ' is done, tap to clear' : 'Stop the timer for step ' + (t.step + 1));
    });
    if (!timers.length) { clearInterval(tick); tick = 0; }
  }
  function startTimer() {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
    var t = { step: step, end: Date.now() + steps[step].secs * 1000, el: document.createElement('button') };
    t.el.type = 'button'; t.el.className = 'chip'; $('.chips', dlg).appendChild(t.el); timers.push(t);
    t.el.addEventListener('click', function () { if (!t.done && !confirm('Stop this timer?')) return; timers.splice(timers.indexOf(t), 1); t.el.remove(); go(step); });
    if (!tick) tick = setInterval(beat, 500); beat(); go(step);
  }
  function drawer(on) {
    var d = $('.drawer', dlg), b = $('[data-drawer]', dlg); if (!b) return;
    if (on && !d.firstChild) { $$('#ingredients .group').forEach(function (g) { d.appendChild(g.cloneNode(true)); }); draw(); }
    d.hidden = !on; b.setAttribute('aria-expanded', on); $('span', b).textContent = on ? 'Hide' : 'Ingredients';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button,a'); if (!b) return; var d = b.dataset;
    if (d.sv) { var n = +d.sv; sv = base === 1 && !$('[data-svw]') && (sv < 1 || sv === 1 && n < 0) ? sv + n / 2 : sv + n; sv = Math.max(.5, sv); if (base > 1) sv = Math.max(1, sv); draw(); save(); }
    else if (d.tab) { $('.body').dataset.show = d.tab; $$('.tab').forEach(function (t) { t.setAttribute('aria-pressed', t === b); }); var y = $('.tabs').offsetTop; if (scrollY > y) scrollTo(0, y); }
    else if ('close' in d) shut();
    else if ('drawer' in d) drawer($('.drawer', dlg).hidden);
    else if (b.classList.contains('cprev')) go(step - 1);
    else if (b.classList.contains('cnext')) { if (step === steps.length - 1) { step = 0; save(); shut(); } else go(step + 1); }
    else if (b.classList.contains('timer')) startTimer();
    else if ('back' in d && history.length > 1 && document.referrer.indexOf(location.origin + b.getAttribute('href')) === 0 && !/recipes/.test(document.referrer)) { e.preventDefault(); history.back(); }
  });
  document.addEventListener('change', function (e) { var k = e.target.dataset.tick; if (!k) return; if (e.target.checked) ticks[k] = 1; else delete ticks[k]; draw(); save(); });
  if (dlg) dlg.addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight' && step < steps.length - 1) go(step + 1); if (e.key === 'ArrowLeft') go(step - 1); });
  draw();
})();
