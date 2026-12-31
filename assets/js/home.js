// Front page: moods, search and the plate that decides.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), stage = $('stage'), count = $('count'), clear = $('clear'), none = $('none');
  var pills = [].slice.call(document.querySelectorAll('[data-mood]'));
  var cards = [].slice.call(document.querySelectorAll('.pcard'));

  // "kjuklingur" finds "kjúklingur", and "nudlur" finds "núðlur".
  function fold(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ð/g, 'd').replace(/þ/g, 'th').replace(/æ/g, 'ae').replace(/ø/g, 'o');
  }
  // Extra words for a tag, so both languages find the same recipes.
  var also = {
    chicken: 'kjúklingur kjúlli', beef: 'nautakjöt nautahakk hakk ground beef', pork: 'svín svínakjöt', fish: 'fiskur',
    soup: 'súpa', handheld: 'burger hamborgari samloka sandwich', baking: 'bakstur', sides: 'meðlæti sósa sauce', pasta: 'núðlur noodles'
  };
  // The same ingredient in the other language.
  var pairs = [['laukur', 'onion'], ['hvítlaukur', 'garlic'], ['sveppir', 'mushroom'], ['kartöflur', 'potatoes'], ['gulrætur', 'carrots'],
    ['egg', 'eggs'], ['ostur', 'cheese'], ['rjómi', 'cream'], ['mjólk', 'milk'], ['smjör', 'butter'], ['hrísgrjón', 'rice'], ['rís', 'rice'],
    ['tómatur', 'tomato'], ['tómatar', 'tomatoes'], ['gúrka', 'cucumber'], ['paprika', 'bell pepper'], ['beikon', 'bacon'], ['túna', 'tuna'],
    ['hakk', 'ground beef'], ['hveiti', 'flour'], ['brauð', 'bread'], ['sýrður', 'sour cream'], ['engifer', 'ginger'], ['sítróna', 'lemon'],
    ['steinselja', 'parsley'], ['púðursykur', 'brown sugar'], ['karrý', 'curry'], ['kóríander', 'cilantro'], ['þorskur', 'cod'], ['ýsa', 'haddock']];
  pairs = pairs.map(function (p) { return p.map(fold); });
  var items = cards.map(function (el) {
    var k = el.dataset.k.split(' '), t = fold(el.dataset.s + ' ' + el.dataset.k + ' ' + k.map(function (x) { return also[x] || ''; }).join(' '));
    var words = t.split(/[^a-z0-9]+/), extra = [];
    pairs.forEach(function (p) {
      if (p[0].split(' ').every(function (w) { return words.indexOf(w) >= 0; })) extra.push(p[1]);
      if (t.indexOf(p[1]) >= 0) extra.push(p[0]);
    });
    t += ' ' + extra.join(' ');
    return { el: el, k: k, m: +el.dataset.m, p: +el.dataset.p, t: t, title: fold(el.querySelector('h3').textContent), w: t.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; }) };
  });
  // One wrong, missing, extra or swapped letter.
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1 || a === b) return a === b;
    var i = 0; while (i < a.length && a[i] === b[i]) i++;
    var x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  var url = new URLSearchParams(location.search), mood = url.get('mood') || '';
  q.value = url.get('q') || '';

  function inMood(it) {
    if (!mood) return true;
    var p = pills.filter(function (x) { return x.dataset.mood === mood; })[0];
    if (p && p.dataset.max) return it.m > 0 && it.m <= +p.dataset.max;
    if (p && p.dataset.prot) return it.p >= +p.dataset.prot;
    return it.k.indexOf(mood) >= 0;
  }
  function draw() {
    var text = fold(q.value.trim()), words = text.split(/\s+/).filter(Boolean);
    var pool = items.filter(inMood);
    var hits = pool.filter(function (it) { return words.every(function (w) { return it.t.indexOf(w) >= 0; }); });
    if (!hits.length && words.length) hits = pool.filter(function (it) {
      return words.every(function (w) { return it.t.indexOf(w) >= 0 || (w.length > 3 && it.w.some(function (x) { return near(w, x) || near(w, x.slice(0, w.length)); })); });
    });
    var box = $('plates');
    items.forEach(function (it, i) {
      it.el.hidden = hits.indexOf(it) < 0;
      it.el.style.order = words.length && it.title.indexOf(words[0]) >= 0 ? -1 : 0;
    });
    pills.forEach(function (p) { p.setAttribute('aria-pressed', p.dataset.mood === mood); });
    var pill = pills.filter(function (x) { return x.dataset.mood === mood; })[0];
    var n = hits.length + (hits.length === 1 ? ' recipe' : ' recipes');
    count.textContent = words.length ? n : mood ? (pill ? pill.textContent : mood[0].toUpperCase() + mood.slice(1)) + ' (' + hits.length + ')' : 'All recipes';
    none.hidden = !!hits.length; box.hidden = !hits.length;
    clear.hidden = !words.length && !mood;
    stage.hidden = !!words.length || !feats.length;
    var s = new URLSearchParams(); if (mood) s.set('mood', mood); if (q.value.trim()) s.set('q', q.value.trim());
    try { history.replaceState(null, '', location.pathname + (s.toString() ? '?' + s : '')); } catch (e) {}
  }

  var feats = JSON.parse($('feats').textContent), bag = [], now;
  function shuffle(first) {
    if (!feats.length) return;
    if (!bag.length) { bag = feats.slice().sort(function () { return Math.random() - .5; }); if (bag[bag.length - 1] === now) bag.unshift(bag.pop()); }
    var f = now = bag.pop(), a = $('feat'), img = a.querySelector('img');
    a.href = f.u; a.firstChild.style.aspectRatio = f.r;
    img.srcset = f.ss; img.src = f.s; img.alt = f.t;
    stage.querySelector('.stcap b').textContent = f.t;
    stage.querySelector('.stcap b+span').textContent = f.m + ' min, ' + f.k + ' kcal';
    stage.classList.remove('go'); void stage.offsetWidth; stage.classList.add('go');
  }
  $('dice').addEventListener('click', function () { shuffle(); });
  q.addEventListener('input', draw);
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') q.blur(); });
  clear.addEventListener('click', function () { q.value = ''; mood = ''; draw(); });
  pills.forEach(function (p) { p.addEventListener('click', function () { mood = mood === p.dataset.mood ? '' : p.dataset.mood; draw(); }); });
  // The plate you tap grows into the one on the recipe page.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.pcard,.pl'); if (!a) return;
    var old = document.querySelector('.plate[style*=view-transition]'); if (old) old.style.viewTransitionName = '';
    a.querySelector('.plate').style.viewTransitionName = 'plate';
    try { sessionStorage.setItem('from-home', '1'); } catch (err) {}
  });
  var day = document.querySelector('.wk [data-dow="' + new Date().getDay() + '"]'); if (day) day.classList.add('today');
  shuffle(); draw();
  var on = pills.filter(function (p) { return p.dataset.mood === mood; })[0]; if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.parentNode.scrollLeft = on.offsetLeft - 20;
})();
