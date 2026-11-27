/* Order flow. A mock: everything stays in memory, nothing is stored and nothing is sent anywhere. */
(function () {
  var JR = window.JR, t = JR.t;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  var PARTS = [{ k: 'order.parts.4' }, { k: 'order.parts.6' }, { k: 'order.parts.8' }];
  var PIECES = [['12 pièces', '12 pieces'], ['24 pièces', '24 pieces']];
  var TRAYS = [['Demi-plaque', 'Half tray'], ['Plaque entière', 'Full tray']];
  // example: true = invented price, shown with the "exemple" tag. Otherwise the price comes from the bakery's menus.
  var PRODUCTS = [
    { id: 'fraisier', entremets: true, tab: 'sweet', img: 'fraisier', fr: 'Fraisier aux fruits frais', en: 'Fraisier with fresh fruit', sizes: PARTS, prices: [22, 32, 42], example: true },
    { id: 'fruits_rouges', entremets: true, tab: 'sweet', img: 'entremets-fruits-rouges', fr: 'Entremets fruits rouges', en: 'Red berry layered cake', sizes: PARTS, prices: [24, 34, 44], example: true },
    { id: 'orange', entremets: true, tab: 'sweet', img: 'entremets-orange', fr: 'Entremets orange', en: 'Entremets orange', sizes: PARTS, prices: [24, 34, 44], example: true },
    { id: 'coco', entremets: true, tab: 'sweet', img: 'entremets-coco', fr: 'Entremets coco', en: 'Entremets coco', sizes: PARTS, prices: [24, 34, 44], example: true },
    { id: 'tarte_fraises', tab: 'sweet', img: 'tarte-fraises', fr: 'Tarte fraises framboises', en: 'Strawberry and raspberry tart', sizes: PARTS, prices: [18, 26, 34], example: true },
    { id: 'tarte_citron', tab: 'sweet', img: 'tarte-citron', fr: 'Tarte citron meringuée', en: 'Lemon meringue tart', sizes: PARTS, prices: [18, 26, 34], example: true },
    { id: 'tarte_abricot', tab: 'sweet', img: 'tarte-abricot', fr: 'Tarte abricot', en: 'Apricot tart', sizes: PARTS, prices: [18, 26, 34], example: true },
    { id: 'mignardises', tab: 'sweet', img: 'mignardises', w: [480, 640], fr: 'Plateau de mignardises', en: 'Petits fours platter', sizes: [['20 pièces', '20 pieces'], ['40 pièces', '40 pieces']], prices: [28, 52], example: true },
    { id: 'piece_montee', tab: 'sweet', img: 'piece-montee', fr: 'Pièce montée', en: 'Pièce montée', quote: true, desc: 'order.p.piece_montee.desc' },
    { id: 'mini_bagnat', tab: 'savoury', img: 'mini-bagnat', fr: 'Mini pan bagnat', en: 'Mini pan bagnat', sizes: PIECES, prices: [24, 48], unit: [2, 'unit.piece'] },
    { id: 'mini_bagel', tab: 'savoury', img: 'mini-bagel', fr: 'Mini bagel', en: 'Mini bagel', sizes: PIECES, prices: [24, 48], unit: [2, 'unit.piece'] },
    { id: 'pissaladiere', tab: 'savoury', fr: 'Pissaladière', en: 'Pissaladière', sizes: TRAYS, prices: [19, 36], desc: 'order.p.pissaladiere.desc' },
    { id: 'pizza', tab: 'savoury', img: 'pizza', fr: 'Pizza', en: 'Pizza', sizes: TRAYS, prices: [19, 36] },
    { id: 'verrines', tab: 'savoury', fr: 'Plateau de 15 verrines', en: 'Platter of 15 verrines', sizes: [['La Provençale'], ['La Nordique'], ['La Gasconne']], prices: [33, 33, 33], unit: [2.2, 'unit.piece'] },
    { id: 'petits_fours', tab: 'savoury', fr: 'Petits fours apéritif', en: 'Savoury petits fours', sizes: [['300 g'], ['500 g'], ['1 kg']], prices: [13.8, 23, 46], unit: [4.6, 'unit.100g'] }
  ];
  // Noël et réveillon: the bakery's real Carte des Fêtes 2025. The bûches come from the list the Noël page is built from.
  var BUCHE_SIZES = [['4 parts', 'For 4'], ['6 parts', 'For 6'], ['8 parts', 'For 8'], ['10 parts', 'For 10'], ['12 parts', 'For 12'], ['Bûchette', 'Bûchette']];
  var FLAVOURS = ['Grand Marnier', 'Moka', 'Praliné', 'Chocolat', 'Marron', 'Pistache'];
  (window.JR_NOEL || []).forEach(function (b) {
    var part = b.trad ? 5 : 6;  // euros per portion; a bûchette is 5,80 (5,00 for the traditional ones)
    PRODUCTS.push({ id: b.id, tab: 'noel', noel: true, img: b.img, fr: b.name, en: b.name, desc: b.desc, sizes: BUCHE_SIZES,
      prices: [4, 6, 8, 10, 12].map(function (n) { return n * part; }).concat(b.trad ? 5 : 5.8), unit: [part, 'unit.part'], flavours: b.trad ? FLAVOURS : null });
  });
  PRODUCTS.push(
    { id: 'n_bouchees', tab: 'noel', noel: true, fr: 'Bouchée à la Reine maison', en: 'Bouchée à la Reine maison', sizes: [['Terre'], ['Mer']], prices: [8, 8], unit: [8, 'unit.piece'], desc: 'noel.s.bouchees' },
    { id: 'n_navettes', tab: 'noel', noel: true, fr: 'Navettes garnies', en: 'Navettes garnies', sizes: PIECES, prices: [24, 48], unit: [2, 'unit.piece'], desc: 'noel.s.navettes' },
    { id: 'n_pain_mie', tab: 'noel', noel: true, fr: 'Pain de mie carré', en: 'Pain de mie carré', sizes: [['Petit', 'Small'], ['Grand', 'Large']], prices: [4, 5] },
    { id: 'n_figues_noix', tab: 'noel', noel: true, fr: 'Pain aux figues ou aux noix', en: 'Pain aux figues ou aux noix', sizes: [['Figues', 'Fig'], ['Noix', 'Walnut']], prices: [3.8, 3.8] },
    { id: 'n_sans_gluten', tab: 'noel', noel: true, fr: 'Pain sans gluten', en: 'Pain sans gluten', sizes: [['La pièce', 'Each']], prices: [5] },
    { id: 'n_brochette', tab: 'noel', noel: true, fr: 'Brochette de petits pains', en: 'Brochette de petits pains', sizes: [['La brochette', 'Per skewer']], prices: [3] }
  );
  var BY_ID = {};
  PRODUCTS.forEach(function (p, n) { p.n = n; BY_ID[p.id] = p; });

  var cart = {};   // "id|sizeIndex|flavourIndex" -> quantity
  var picked = {}; // id -> size index showing on the card
  var flav = {};   // id -> flavour index showing on the card (traditional bûche only)
  var keyOf = function (p) { return p.id + '|' + (picked[p.id] || 0) + '|' + (flav[p.id] || 0); };
  var fresh = '';  // cart key of the line just added, so only that line slides in
  var state = { step: 1, shop: null, date: '', time: '', name: '', phone: '', message: '', note: '', done: false };

  var flow = $('#commande'), done = $('#done'), sheet = $('#sheet'), next = $('#next'), errBox = $('#order-error');
  var fDate = $('#date'), fDay = $('#jour'), fTime = $('#heure'), fName = $('#nom'), fTel = $('#tel'), fMsg = $('#message'), fNote = $('#note');

  // ---------- formatting
  var en = function () { return JR.lang() === 'en'; };
  var pName = function (p) { return en() ? p.en : p.fr; };
  var sizeLabel = function (p, i) { var s = p.sizes[i]; return s.k ? t(s.k) : (en() && s[1]) || s[0]; };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var local = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  function fmtDate(s) { return new Intl.DateTimeFormat(en() ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(local(s)); }
  function fmtTime(hm) {
    var h = +hm.slice(0, 2), m = hm.slice(3);
    return en() ? ((h + 11) % 12 + 1) + ':' + m + (h < 12 ? ' am' : ' pm') : h + 'h' + m;
  }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return iso(d); }
  var MAX = addDays(60);
  // Layered cakes need 48 hours (the bakery's own rule). For anything else the demo asks for one day, shown as an example.
  var hasEntremets = function () { return lines().some(function (l) { return l.p.entremets; }); };
  var minDate = function () { return addDays(hasEntremets() ? 2 : 1); };
  // A festive order is collected on one of the three days the 2025 menu names: 24, 25 or 31 December (next ones to come).
  var isNoel = function () { return lines().some(function (l) { return l.p.noel; }); };
  function festiveDays() {
    var tomorrow = addDays(1), y = new Date().getFullYear();
    var days = ['-12-24', '-12-25', '-12-31'].map(function (d) { return y + d; }).filter(function (d) { return d >= tomorrow; });
    return days.length ? days : ['-12-24', '-12-25', '-12-31'].map(function (d) { return (y + 1) + d; });
  }

  // Collection slots, every 30 minutes, the last one 30 minutes before closing
  function slots(shop, date) {
    if (!shop || !date) return [];
    var sunday = local(date).getDay() === 0 || date.slice(5) === '12-25';  // Valbonne keeps Sunday hours on public holidays
    var range = shop === 'antibes' ? [360, 1170] : sunday ? [390, 750] : [390, 1140];
    var out = [];
    for (var m = range[0]; m <= range[1]; m += 30) out.push(('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2));
    return out;
  }
  var phoneOk = function (v) { return /^(0\d{9}|\+33\d{9})$/.test(v.replace(/[\s.]/g, '')); };

  // ---------- cart
  function lines() {
    return Object.keys(cart).map(function (k) {
      var a = k.split('|');
      return { k: k, p: BY_ID[a[0]], i: +a[1], f: +a[2], q: cart[k] };
    }).sort(function (x, y) { return x.p.n - y.p.n || x.i - y.i || x.f - y.f; });
  }
  var count = function () { return lines().reduce(function (n, l) { return n + l.q; }, 0); };
  var total = function () { return lines().reduce(function (n, l) { return n + (l.p.quote ? 0 : l.q * l.p.prices[l.i]); }, 0); };
  var hasSweet = function () { return lines().some(function (l) { return l.p.tab === 'sweet'; }); };
  var shopName = function () { return t('home.shops.' + state.shop + '.name'); };

  function slipHTML() {
    var ls = lines(), h = '<h2>' + esc(t('order.cart.title')) + '</h2>';
    if (!ls.length) return h + '<p class="slip-empty">' + esc(t('order.cart.empty')) + '</p>';
    h += '<ul>' + ls.map(function (l) {
      var price = l.p.quote ? t('order.quote') : (l.q > 1 ? l.q + ' × ' : '') + JR.eur(l.p.prices[l.i]);
      var detail = l.p.quote ? '' : sizeLabel(l.p, l.i) + (l.p.flavours ? ', ' + l.p.flavours[l.f] : '');
      return '<li' + (l.k === fresh ? ' class="is-new"' : '') + '><span>' + esc(pName(l.p)) + (detail ? '<small>' + esc(detail) + '</small>' : '') +
        '</span><span class="pl-dots" aria-hidden="true"></span><span class="pl-price">' + esc(price) + '</span></li>';
    }).join('') + '</ul>';
    h += '<p class="slip-total"><span>' + esc(t('order.cart.total')) + '</span><span>' + JR.eur(total()) + '</span></p>';
    if (ls.some(function (l) { return l.p.quote; })) h += '<p class="slip-quote">' + esc(t('order.cart.quote')) + '</p>';
    var meta = '';
    if (state.shop) meta += '<p>' + esc(t('order.done.where', { boutique: shopName() })) + '</p>';
    if (state.date && state.time) meta += '<p>' + esc(t('order.done.when', { date: fmtDate(state.date), heure: fmtTime(state.time) })) + '</p>';
    if (state.done && state.name) meta += '<p>' + esc(state.name) + ', ' + esc(state.phone) + '</p>';
    if (state.done && state.note) meta += '<p>' + esc(t('order.done.note', { note: state.note })) + '</p>';
    if (state.message && hasSweet()) meta += '<p class="slip-msg">« ' + esc(state.message) + ' »</p>';
    return h + (meta ? '<div class="slip-meta">' + meta + '</div>' : '');
  }
  function paintCart() {
    var html = slipHTML(), n = count();
    $('#slip').innerHTML = html; $('#slip-sheet').innerHTML = html; $('#slip-done').innerHTML = html;
    $('#cart-count').textContent = n === 1 ? t('order.cart.count_one') : t('order.cart.count_many', { n: n });
    $('#cart-total').textContent = JR.eur(total());
  }
  function say(msg) { $('#live').textContent = msg; }

  // ---------- step 1: products
  function cardHTML(p) {
    var name = esc(pName(p)), w = p.w || [480, 960];
    var photo = p.img
      ? '<div class="print"><img src="img/' + p.img + '-480.webp" srcset="img/' + p.img + '-480.webp 480w, img/' + p.img + '-' + w[1] + '.webp ' + w[1] + 'w" ' +
        'sizes="(min-width:1100px) 250px, (min-width:768px) 30vw, 46vw" width="' + w[1] + '" height="' + w[1] * 1.25 + '" alt="" loading="lazy" decoding="async"></div>'
      : '<div class="nophoto" aria-hidden="true">' + name + '</div>';
    var options = function (list, current) {
      return list.map(function (label, i) { return '<option value="' + i + '"' + (i === current ? ' selected' : '') + '>' + esc(label) + '</option>'; }).join('');
    };
    var labels = p.quote ? [] : p.sizes.map(function (_, i) { return sizeLabel(p, i); });
    var chips = p.quote ? '' : labels.length > 4
      ? '<label class="pick"><span class="visually-hidden">' + esc(t('order.size')) + '</span><select name="size-' + p.id + '">' + options(labels, picked[p.id] || 0) + '</select></label>'
      : '<fieldset class="chips"><legend class="visually-hidden">' + esc(t('order.size')) + '</legend>' + labels.map(function (label, i) {
        return '<label><input type="radio" name="size-' + p.id + '" value="' + i + '"' + (i === (picked[p.id] || 0) ? ' checked' : '') + '><span>' + esc(label) + '</span></label>';
      }).join('') + '</fieldset>';
    if (p.flavours) chips += '<label class="pick"><span class="pick-label">' + esc(t('order.flavour')) + '</span><select name="flav-' + p.id + '">' + options(p.flavours, flav[p.id] || 0) + '</select></label>';
    return '<article class="card" data-id="' + p.id + '"><div class="card-photo">' + photo +
      '<span class="pastille card-pastille" aria-hidden="true"><img src="img/logo-or.png" width="26" height="26" alt=""></span></div>' +
      '<div class="card-body"><h3>' + name + '</h3>' + (p.desc ? '<p class="card-desc">' + esc(t(p.desc)) + '</p>' : '') + chips +
      '<p class="card-price"></p><div class="card-ctl"></div></div></article>';
  }
  function paintCard(card, focus) {
    var p = BY_ID[card.getAttribute('data-id')], i = picked[p.id] || 0, q = cart[keyOf(p)] || 0;
    var price = '';
    if (!p.quote) {
      price = '<span>' + JR.eur(p.prices[i]) + '</span>' + (p.example ? '<span class="tag">' + esc(t('tag.example')) + '</span>' : '') +
        (p.unit ? '<small>' + JR.eur(p.unit[0]) + ' ' + esc(t(p.unit[1])) + '</small>' : '');
    }
    $('.card-price', card).innerHTML = price;
    var label = esc(pName(p));
    $('.card-ctl', card).innerHTML = q
      ? '<div class="qty" role="group" aria-label="' + esc(t('order.qty')) + ', ' + label + '"><button type="button" data-act="less" aria-label="' + esc(t(q === 1 ? 'order.remove' : 'order.qty_less')) + '">−</button>' +
        '<output>' + q + '</output><button type="button" data-act="more" aria-label="' + esc(t('order.qty_more')) + '">+</button></div>'
      : '<button type="button" class="btn btn--ghost" data-act="add" aria-label="' + esc(t('order.add')) + ', ' + label + '">' + esc(t('order.add')) + '</button>';
    var inCart = lines().some(function (l) { return l.p === p; });
    card.classList.toggle('is-in', inCart);
    if (focus) { var b = $('[data-act="' + focus + '"]', card) || $('[data-act]', card); if (b) b.focus(); }
  }
  function paintProducts() {
    ['sweet', 'savoury', 'noel'].forEach(function (tab) {
      var panel = $('#panel-' + tab);
      panel.innerHTML = PRODUCTS.filter(function (p) { return p.tab === tab; }).map(cardHTML).join('');
      $$('.card', panel).forEach(function (c) { paintCard(c); });
    });
  }
  $$('.products').forEach(function (panel) {
    panel.addEventListener('change', function (e) {
      var kind = (e.target.name || '').slice(0, 5);
      if (kind === 'size-' || kind === 'flav-') {
        var card = e.target.closest('.card');
        (kind === 'size-' ? picked : flav)[card.getAttribute('data-id')] = +e.target.value;
        paintCard(card);
      }
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var card = b.closest('.card'), p = BY_ID[card.getAttribute('data-id')], i = picked[p.id] || 0, key = keyOf(p);
      var act = b.getAttribute('data-act'), q = (cart[key] || 0) + (act === 'less' ? -1 : 1);
      if (q > 0) cart[key] = Math.min(q, 20); else delete cart[key];
      var size = p.quote ? t('order.quote') : sizeLabel(p, i);
      if (act === 'add') say(t('order.live.added', { produit: pName(p), taille: size }));
      if (q === 0) say(t('order.live.removed', { produit: pName(p) }));
      paintCard(card, q === 0 ? 'add' : act === 'add' ? 'more' : act);
      fresh = act === 'add' ? key : ''; paintCart(); fresh = ''; clearErrors();
    });
  });

  // Tabs, with arrow keys
  var tabs = $$('[role="tab"]');
  function selectTab(tab, focus) {
    tabs.forEach(function (x) {
      var on = x === tab;
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    $('#noel-note').hidden = tab.id !== 'tab-noel';
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, n) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? tabs.length - 1 : 0;
      if (step) { e.preventDefault(); selectTab(tabs[(n + step) % tabs.length], true); }
    });
  });

  // ---------- steps
  function paintStep(focus) {
    $$('.step').forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== state.step; });
    $$('.stepper li').forEach(function (li) {
      var n = +li.getAttribute('data-step');
      li.classList.toggle('is-done', n < state.step); li.classList.toggle('is-current', n === state.step);
      if (n === state.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      $('button', li).disabled = n >= state.step;
    });
    $$('.stepbar i').forEach(function (i, n) { i.classList.toggle('is-on', n < state.step); });
    $('#progress').textContent = t('order.steps.progress', { n: state.step }) + ', ' + t('order.steps.' + state.step).toLowerCase();
    $$('.js-back').forEach(function (b) { b.hidden = state.step === 1; });
    next.textContent = t(state.step === 4 ? 'order.submit' : 'order.next');
    if (state.step === 3) paintSlots();
    if (state.step === 4) { $('#message-wrap').hidden = !hasSweet(); paintCount(); }
    if (focus) { var h = $('.step:not([hidden]) h2'); h.focus({ preventScroll: true }); window.scrollTo(0, flow.getBoundingClientRect().top + window.scrollY - 90); }
  }
  function go(n) { clearErrors(); state.step = n; paintStep(true); paintCart(); }
  $$('.js-back').forEach(function (b) { b.addEventListener('click', function () { go(state.step - 1); }); });
  $$('.stepper button').forEach(function (b) { b.addEventListener('click', function () { go(+b.parentNode.getAttribute('data-step')); }); });

  function paintSlots() {
    var festive = isNoel();
    fDate.min = minDate(); fDate.max = MAX;
    fDate.closest('.field').hidden = festive; fDay.closest('.field').hidden = !festive;
    if (festive) {
      var days = festiveDays();
      if (days.indexOf(state.date) < 0) state.date = '';
      fDay.innerHTML = '<option value="">' + esc(t('order.s3.day_placeholder')) + '</option>' +
        days.map(function (d) { return '<option value="' + d + '"' + (d === state.date ? ' selected' : '') + '>' + esc(fmtDate(d)) + '</option>'; }).join('');
    }
    $('#lead-time').innerHTML = festive ? esc(t('order.noel.dates')) + ' <span class="tag">' + esc(t('noel.deadline.tag')) + '</span>'
      : hasEntremets() ? esc(t('order.s3.lead_time'))
      : esc(t('order.s3.lead_other')) + ' <span class="tag">' + esc(t('tag.example')) + '</span>';
    var list = slots(state.shop, state.date);
    if (list.indexOf(state.time) < 0) state.time = '';
    fTime.innerHTML = '<option value="">' + esc(t('order.s3.time_placeholder')) + '</option>' +
      list.map(function (s) { return '<option value="' + s + '"' + (s === state.time ? ' selected' : '') + '>' + esc(fmtTime(s)) + '</option>'; }).join('');
    $('#hours-line').textContent = state.shop ? t('order.s3.hours_' + state.shop) : '';
  }
  function paintCount() { $('#message-count').textContent = t('order.s4.message_count', { n: fMsg.value.length }); }

  // ---------- validation
  function fieldError(el, msg) {
    var box = $('#' + el.id + '-err');
    box.hidden = !msg; box.textContent = msg || '';
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  var CHECKS = {
    date: function () { return state.date && state.date >= minDate() && state.date <= MAX ? '' : t('order.err.date', { date: fmtDate(minDate()) }); },
    jour: function () { return festiveDays().indexOf(state.date) > -1 ? '' : t('order.err.day'); },
    heure: function () { return state.time ? '' : t('order.err.time'); },
    nom: function () { return state.name ? '' : t('order.err.name'); },
    tel: function () { return phoneOk(state.phone) ? '' : t('order.err.phone'); }
  };
  function read() {
    state.date = isNoel() ? fDay.value : fDate.value; state.time = fTime.value; state.name = fName.value.trim(); state.phone = fTel.value.trim();
    state.message = fMsg.value.trim(); state.note = fNote.value.trim();
    var r = $('input[name="boutique"]:checked'); state.shop = r ? r.value : null;
  }
  function clearErrors() { errBox.hidden = true; errBox.textContent = ''; }
  function showError(msg) { errBox.textContent = msg; errBox.hidden = false; }
  function validate() {
    read(); clearErrors();
    if (state.step === 1) return count() ? true : (showError(t('order.err.empty_cart')), false);
    if (state.step === 2) return state.shop ? true : (showError(t('order.err.shop')), $('input[name="boutique"]').focus(), false);
    var bad = (state.step === 3 ? [isNoel() ? fDay : fDate, fTime] : [fName, fTel]).filter(function (el) { return !fieldError(el, CHECKS[el.id]()); });
    if (!bad.length) return true;
    showError(t(bad.length > 1 ? 'order.err.summary_many' : 'order.err.summary', { n: bad.length }));
    bad[0].focus();
    return false;
  }
  [fDate, fDay, fTime, fName, fTel].forEach(function (el) {
    el.addEventListener('blur', function () { read(); if (el.value || el.getAttribute('aria-invalid')) fieldError(el, CHECKS[el.id]()); });
  });
  // a corrected field drops its error at once
  function recheck(el) { if (el.getAttribute('aria-invalid') && fieldError(el, CHECKS[el.id]()) && !$('.step:not([hidden]) [aria-invalid]')) clearErrors(); }
  [fDate, fDay].forEach(function (el) { el.addEventListener('change', function () { read(); paintSlots(); paintCart(); recheck(el); }); });
  fTime.addEventListener('change', function () { read(); paintCart(); recheck(fTime); });
  fMsg.addEventListener('input', function () { read(); paintCount(); paintCart(); });
  $$('input[name="boutique"]').forEach(function (r) { r.addEventListener('change', function () { read(); clearErrors(); paintCart(); }); });

  next.addEventListener('click', function () {
    if (!validate()) return;
    if (state.step < 4) return go(state.step + 1);
    state.done = true;
    paintDone();
    flow.hidden = true; $('.page-top--order').hidden = true; done.hidden = false;
    window.scrollTo(0, 0);
    $('#done-title').focus({ preventScroll: true });
  });
  function paintDone() {
    var first = state.name.split(/\s+/)[0];
    $('#done-title').textContent = first ? t('order.done.title', { prenom: first }) : t('order.done.title', { prenom: '' }).replace(/,\s*\./, '.');
    paintCart();
  }
  $('#again').addEventListener('click', function () {
    cart = {}; picked = {}; flav = {};
    state = { step: 1, shop: null, date: '', time: '', name: '', phone: '', message: '', note: '', done: false };
    [fDate, fDay, fName, fTel, fMsg, fNote].forEach(function (el) { el.value = ''; fieldError(el, ''); });
    $$('input[name="boutique"]').forEach(function (r) { r.checked = false; });
    done.hidden = true; flow.hidden = false; $('.page-top--order').hidden = false;
    paintProducts(); selectTab(tabs[0]); paintStep(true); paintCart();
  });

  // Bottom sheet with the slip, on small screens
  $('#cart-btn').addEventListener('click', function () { sheet.showModal(); });
  $('.sheet-close').addEventListener('click', function () { sheet.close(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });

  // ---------- start
  var pre = (location.search.match(/[?&]boutique=(antibes|valbonne)/) || [])[1];
  if (pre) { $('input[name="boutique"][value="' + pre + '"]').checked = true; state.shop = pre; }
  var wanted = (location.search.match(/[?&]noel=([a-z_-]+)/) || [])[1];
  if (wanted && BY_ID[wanted] && BY_ID[wanted].noel) cart[wanted + '|0|0'] = 1;
  function paintAll() { paintProducts(); paintStep(false); paintCart(); if (state.done) paintDone(); }
  paintAll();
  if (wanted || /[?&]tab=noel/.test(location.search)) {
    selectTab($('#tab-noel'));
    var chosen = wanted && $('.card[data-id="' + wanted + '"]');
    if (chosen) chosen.scrollIntoView({ block: 'center' });
  }
  document.addEventListener('jr:lang', function () { clearErrors(); $$('.field .err').forEach(function (e) { e.hidden = true; }); paintAll(); });
})();
