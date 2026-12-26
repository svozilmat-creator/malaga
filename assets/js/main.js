// Progressive enhancement: active nav section + lightbox. Page works fully without JS.
(function () {
  'use strict';

  // Top bar: solid after hero, current chapter label, chapters overlay
  var topbar = document.getElementById('topbar');
  var chapterLabel = document.getElementById('current-chapter');
  var overlay = document.getElementById('chapters-overlay');
  var openBtn = document.getElementById('chapters-open');
  var closeBtn = document.getElementById('chapters-close');
  var lastFocus2 = null;
  function onTopbarScroll() {
    if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 40);
  }
  addEventListener('scroll', onTopbarScroll, { passive: true }); onTopbarScroll();
  var chapterEls = Array.prototype.slice.call(document.querySelectorAll('[data-chapter]'));
  if ('IntersectionObserver' in window && chapterLabel && chapterEls.length) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) chapterLabel.textContent = e.target.getAttribute('data-chapter');
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    chapterEls.forEach(function (el) { co.observe(el); });
  }
  function openOverlay() {
    if (!overlay) return;
    lastFocus2 = document.activeElement;
    overlay.hidden = false;
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }
  function closeOverlay() {
    if (!overlay) return;
    overlay.hidden = true;
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lastFocus2 && lastFocus2 !== document.body) lastFocus2.focus();
    else if (openBtn) openBtn.focus();
  }
  if (openBtn) openBtn.addEventListener('click', openOverlay);
  if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
  if (overlay) {
    overlay.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', closeOverlay);
    });
    document.addEventListener('keydown', function (ev) {
      if (overlay.hidden) return;
      if (ev.key === 'Escape') { closeOverlay(); return; }
      if (ev.key !== 'Tab') return;
      var focusable = Array.prototype.slice.call(
        overlay.querySelectorAll('a[href],button:not([disabled])'));
      if (!focusable.length) return;
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    });
  }

  // Lightbox for photos and maps
  var dialog = document.getElementById('lightbox');
  var items = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!dialog || !items.length || typeof dialog.showModal !== 'function') return;
  var img = dialog.querySelector('img');
  var caption = dialog.querySelector('figcaption');
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    var a = items[current];
    img.src = a.getAttribute('href');
    img.alt = a.getAttribute('data-caption') || '';
    caption.textContent = a.getAttribute('data-caption') || '';
    if (img.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      img.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    dialog.setAttribute('aria-label', 'Zvětšený obrázek ' + (current + 1) + ' z ' + items.length
      + (caption.textContent ? ': ' + caption.textContent : ''));
    // Preload neighbours
    [current + 1, current - 1].forEach(function (n) {
      var pre = new Image();
      pre.src = items[(n + items.length) % items.length].getAttribute('href');
    });
  }
  items.forEach(function (a, i) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      lastFocus = a;
      show(i);
      dialog.showModal();
      dialog.querySelector('.lb-close').focus();
    });
  });
  dialog.querySelector('.lb-close').addEventListener('click', function () { dialog.close(); });
  dialog.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  dialog.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  dialog.addEventListener('click', function (ev) { if (ev.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowLeft') show(current - 1);
    if (ev.key === 'ArrowRight') show(current + 1);
    if (ev.key === 'Home') show(0);
    if (ev.key === 'End') show(items.length - 1);
  });
  dialog.addEventListener('close', function () {
    img.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  });

  // Touch swipe in lightbox
  var startX = null;
  dialog.addEventListener('touchstart', function (ev) { startX = ev.changedTouches[0].clientX; }, { passive: true });
  dialog.addEventListener('touchend', function (ev) {
    if (startX === null) return;
    var dx = ev.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 48) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });
})();

// ===== Visual upgrade: progress, reveal, parallax, interactive maps =====
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress + hero parallax
  var bar = document.querySelector('.progress');
  var hero = document.querySelector('.hero > img');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
      if (hero && !reduced && scrollY < innerHeight) hero.style.transform = 'translateY(' + scrollY * 0.08 + 'px) scale(1.06)';
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal on scroll
  document.querySelectorAll('.scene,.photo,.food-item,.fact,.chapter-list li,.section-head,.chapter-head,.data-strip>div,.cost-summary,.qa')
    .forEach(function (el) { el.classList.add('reveal'); });
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el, idx) { el.style.setProperty('--i', idx % 4); ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Interactive day maps (Leaflet bundled locally + OpenStreetMap tiles)
  var DAYS = {
  "mon": [
    [
      "Letiště Málaga",
      36.6749,
      -4.4991,
      "15:06 přistání",
      "Vlak C1 do centra 12 min, 1,80 €/osoba. Kartu validovat i při výstupu.",
      "c1"
    ],
    [
      "Málaga Centro-Alameda",
      36.716,
      -4.423,
      "vlak 15:40–16:07",
      "Odtud asi 10 minut pěšky k ubytování.",
      "walk"
    ],
    [
      "Ubytování · Calle Comedias 13",
      36.7213,
      -4.419,
      "Select Malaga Suites · 9,4/10",
      "Dvoupodlažní apartmán, recepce a klíče naproti v č. 18. 282,90 € za 4 noci.",
      "walk"
    ],
    [
      "Bun and Coffee",
      36.721189,
      -4.419427,
      "odpoledne · 4,8/5 · 1 888 recenzí",
      "Pistáciový a ořechový donut, specialty coffee. Asi 391 Kč pro dva.",
      "walk"
    ],
    [
      "Katedrála v Málaze",
      36.7202,
      -4.4193,
      "historické centrum",
      "Katedrála s pomerančovníky, pár minut od ubytování.",
      "walk"
    ],
    [
      "Alcazaba a hradby",
      36.7211,
      -4.4156,
      "cestou nahoru",
      "Hradby Alcazaby a Gibralfara, výstup zezadu po červené značce.",
      "walk"
    ],
    [
      "Mirador de Gibralfaro",
      36.7235,
      -4.4115,
      "západ slunce 18:03",
      "Zezadu po červené značce míň lidí. Výhled na přístav, arénu La Malagueta a moře.",
      "walk"
    ],
    [
      "Los Tacos Málaga",
      36.721,
      -4.4205,
      "večer · 4,8/5 · 4 558 recenzí",
      "Mexická večeře včetně pití, 45 € hotově pro dva.",
      "walk"
    ],
    [
      "Calle Larios · vánoční světla",
      36.7187,
      -4.4224,
      "večer 18:30 / 20:30 / 22:00",
      "Světelná a hudební show na hlavní třídě.",
      "walk"
    ]
  ],
  "tue": [
    [
      "Ubytování · Calle Comedias 13",
      36.7213,
      -4.419,
      "8:10 odchod",
      "Pěšky asi 25 minut na nádraží María Zambrano.",
      "walk"
    ],
    [
      "Málaga María Zambrano",
      36.712,
      -4.432,
      "9:05 vlak",
      "Přímý vlak do El Chorra 9:05–10:02.",
      "train"
    ],
    [
      "El Chorro · nádraží",
      36.915,
      -4.762,
      "10:02 příjezd",
      "Kyvadlový bus 10:30, 2,50 € hotově, denní jízdenka oběma směry.",
      "bus"
    ],
    [
      "El Kiosko · kyvadlový bus",
      36.9265,
      -4.7715,
      "bus 15–20 min",
      "Odtud stezka tunelem 1,5 km, 20–25 minut k severnímu vstupu.",
      "walk"
    ],
    [
      "Přehrada u Caminita",
      36.929,
      -4.774,
      "cestou k vstupu",
      "Tyrkysová přehrada na začátku trasy.",
      "walk"
    ],
    [
      "Caminito · severní vstup",
      36.931,
      -4.772,
      "11:20 sraz · 11:50 start",
      "Vedená prohlídka 19,50 €/osoba, helma v ceně.",
      "walk"
    ],
    [
      "Visutý most",
      36.9015,
      -4.7725,
      "konec soutěsky",
      "Most nad soutěskou, vítr s ním umí houpat.",
      "walk"
    ],
    [
      "Caminito · jižní konec",
      36.899,
      -4.771,
      "8,50 km · 2 h 22 min · 10/10",
      "Lávky nad soutěskou. Zpět vlak z El Chorra 16:39.",
      "train"
    ],
    [
      "Street Food Burger",
      36.717,
      -4.424,
      "večer · 4,8–4,9/5",
      "Burgery, hranolky a pivo, 45 € hotově pro dva.",
      "walk"
    ]
  ],
  "wed": [
    [
      "Ubytování · Calle Comedias 13",
      36.7213,
      -4.419,
      "10:50 odchod",
      "Pěšky k tržnici, odtud bus 2 do zahrady.",
      "walk"
    ],
    [
      "Mercado de Atarazanas",
      36.7183,
      -4.4255,
      "tržnice · stánky do 14:30",
      "Odtud bus 2 směrem Ciudad Jardín na San José, jízdenka 1,40 €.",
      "bus"
    ],
    [
      "Jardín Botánico La Concepción",
      36.7588,
      -4.4258,
      "vstup 5,20 €/osoba",
      "Tropické rostliny, bambus, altán a cypřiše. Od zastávky San José asi 15 minut pěšky.",
      "bus"
    ],
    [
      "Playa de la Malagueta",
      36.7215,
      -4.401,
      "15:10 koupání",
      "Moře kolem 17 °C, stačilo 11 metrů. Pláž asi 15 minut pěšky od ubytování.",
      "walk"
    ],
    [
      "Esquina Granada",
      36.721,
      -4.4185,
      "večer · 4,8/5 · 3 579 recenzí",
      "Paella z mořských plodů a sangria, 1 114,54 Kč kartou. Bez rezervací, příprava asi 30 minut.",
      "walk"
    ],
    [
      "Filtreo Brunch",
      36.723,
      -4.421,
      "4,9/5 · Calle Juan de Padilla 6",
      "Kompletní snídaně 16,90 €/osoba, kousek od ubytování.",
      "walk"
    ]
  ],
  "thu": [
      [
          "Ubytování · start běhu",
          36.7213,
          -4.419,
          "12:14 běh",
          "Polední běh 8,33 km, 53:04, tempo 6:22/km.",
          "run"
      ],
      [
          "Lidl · ranní nákup",
          36.7245,
          -4.4235,
          "ráno",
          "Nákup na snídaně, dvě snídaně z Lidlu asi 350 Kč celkem pro dva.",
          "run"
      ],
      [
          "Mirador de Gibralfaro",
          36.7235,
          -4.4115,
          "převýšení 121 m",
          "Trasa centrum → Gibralfaro → La Malagueta → přístav → centrum.",
          "run"
      ],
      [
          "Playa de la Malagueta",
          36.7215,
          -4.401,
          "podél moře",
          "Běh po promenádě u pláže, výhled na pobřeží.",
          "run"
      ],
      [
          "Přístav · Muelle Uno",
          36.712,
          -4.42,
          "708 kcal · tep 142/min",
          "Závěr běhu kolem přístavu zpět do centra.",
          "walk"
      ],
      [
          "Málaga Centro-Alameda",
          36.716,
          -4.4238,
          "odpoledne · vlak C1",
          "Cercanías C1 asi 34 minut do Torremuelle. Kartu validovat i při výstupu.",
          "c1"
      ],
      [
          "Torremuelle",
          36.5725,
          -4.5875,
          "zastávka C1",
          "Nejbližší zastávka k bílé vesničce, odtud asi 2 km pěšky do kopce.",
          "walk"
      ],
      [
          "Castillo Monumento Colomares",
          36.5953,
          -4.5685,
          "vstup 3,50 €/osoba",
          "Pomník Kryštofu Kolumbovi z cihel a kamene, cestou nahoru.",
          "walk"
      ],
      [
          "La Pala d’Oro",
          36.5948,
          -4.5712,
          "13:00–16:00 · 4,4/5 · 1 532 recenzí",
          "Polední meníčko 16,50 €/osoba: předkrm, hlavní chod, pivo a káva.",
          "walk"
      ],
      [
          "Plaza de España",
          36.5942,
          -4.5728,
          "Benalmádena Pueblo",
          "Náměstí bílé vesničky nad pobřežím.",
          "walk"
      ],
      [
          "Kostel Santo Domingo",
          36.5936,
          -4.5738,
          "terasa a Jardines del Muro",
          "Výhledy na moře od kostela, vstup zdarma.",
          "walk"
      ],
      [
          "Mirador de Orión",
          36.5915,
          -4.5755,
          "vyhlídka",
          "Vyhlídka cestou ke stúpě.",
          "walk"
      ],
      [
          "Buddhistická stúpa",
          36.5887,
          -4.5777,
          "16:00–18:30 · západ 18:03",
          "Stúpa nad pobřežím, dobré místo na západ slunce.",
          "bus"
      ],
      [
          "Benalmádena-Arroyo de la Miel",
          36.5993,
          -4.532,
          "autobusem dolů",
          "Z Pueblo autobusem dolů, tam na vlak C1 zpět do Málagy.",
          "c1"
      ],
      [
          "Málaga Centro-Alameda · návrat",
          36.716,
          -4.4238,
          "večer",
          "Vlakem C1 zpět do centra.",
          "walk"
      ]
  ],
  "fri": [
    [
      "Ubytování · check-out",
      36.7213,
      -4.419,
      "do 11:00",
      "Zavazadla případně na recepci naproti. Ráno nákup asi 8 € a bagetky doma.",
      "walk"
    ],
    [
      "Península Vintage",
      36.7218,
      -4.4215,
      "C. Mártires 7",
      "Kurátorované kousky 70.–90. let.",
      "walk"
    ],
    [
      "Época Vintage & Second Hand",
      36.7208,
      -4.4208,
      "Calle Casapalma 9 · 4,6/5",
      "Malý kvalitní výběr, hlavně dámské.",
      "walk"
    ],
    [
      "Flamingos Vintage Kilo",
      36.724,
      -4.417,
      "C. Ollerías 27",
      "Americké vintage, platí se podle váhy.",
      "walk"
    ],
    [
      "the lab by Next Level",
      36.7215,
      -4.4175,
      "Calle Duende 6 · 4,9/5 · 1 466 recenzí",
      "Batch brew za 4 €, otevřeno denně 9:00–16:00.",
      "walk"
    ],
    [
      "Bar La Cepa de Cádiz",
      36.7205,
      -4.418,
      "poledne · 4,5/5 · 333 recenzí",
      "Víno s tapas, 12 € pro dva.",
      "walk"
    ],
    [
      "Málaga Centro-Alameda",
      36.716,
      -4.423,
      "14:10 vlak C1",
      "Na letišti asi ve 14:22. Uvnitř Schengenu jen bezpečnostní kontrola.",
      "c1"
    ],
    [
      "Letiště Málaga",
      36.6749,
      -4.4991,
      "16:30–19:45 let",
      "Let Málaga → Brno, potom MHD/taxi na parkoviště u Kauflandu na Černovické a autem do Olomouce.",
      "walk"
    ]
  ]
};

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  document.querySelectorAll('.imap').forEach(function (wrap) {
    var key = wrap.getAttribute('data-map');
    var stops = DAYS[key]; if (!stops) return;
    var canvas = wrap.querySelector('.imap-canvas');
    var detail = wrap.querySelector('.place-detail');
    var buttons = Array.prototype.slice.call(wrap.querySelectorAll('.place-btn'));
    var map = null, mounted = false, markers = [];

    function pinIcon(i, on) {
      return L.divIcon({ className: 'pin-wrap', html: '<div class="pin' + (on ? ' pin--on' : '') + '"><span>' + (i + 1) + '</span></div>', iconSize: [36, 36], iconAnchor: [18, 32] });
    }
    function select(i, fromMap) {
      buttons.forEach(function (b, j) { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); });
      markers.forEach(function (m, j) { m.setIcon(pinIcon(j, i === j)); if (i === j) m.setZIndexOffset(1000); else m.setZIndexOffset(0); });
      if (i === null || i === undefined || !stops[i]) {
        detail.innerHTML = '<p class="muted">Klikni na bod na mapě nebo na místo v seznamu.</p>';
        return;
      }
      var s = stops[i];
      var navFocus = detail.contains(document.activeElement) ? document.activeElement.getAttribute('data-nav') : null;
      detail.innerHTML = '<h3>' + (i + 1) + '. ' + esc(s[0]) + '</h3><p class="meta">' + esc(s[3]) + ' · místo ' + (i + 1) + ' z ' + stops.length + '</p><p>' + esc(s[4]) + '</p>'
        + '<div class="place-nav"><button type="button" data-nav="-1"' + (i === 0 ? ' disabled' : '')
        + (i > 0 ? ' aria-label="Předchozí místo: ' + esc(stops[i - 1][0]) + '"' : '') + '>← Předchozí</button>'
        + '<button type="button" data-nav="1"' + (i === stops.length - 1 ? ' disabled' : '')
        + (i < stops.length - 1 ? ' aria-label="Další místo: ' + esc(stops[i + 1][0]) + '"' : '') + '>Další místo →</button></div>';
      detail.querySelectorAll('[data-nav]').forEach(function (b) {
        b.addEventListener('click', function () { select(i + parseInt(b.getAttribute('data-nav'), 10), false); });
      });
      if (navFocus) {
        var nextBtn = detail.querySelector('[data-nav="' + navFocus + '"]:not([disabled])')
          || detail.querySelector('[data-nav]:not([disabled])');
        if (nextBtn) nextBtn.focus();
      }
      detail.setAttribute('aria-live', 'polite');
      if (!fromMap && map) map.setView([s[1], s[2]], Math.max(map.getZoom(), 15), { animate: !reduced });
    }
    buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { select(i, false); }); });

    function fail() {
      wrap.classList.add('failed');
      canvas.innerHTML = '<p class="imap-fail" role="status">Mapa se nenačetla. Místa dne jsou v seznamu vedle mapy.</p>';
    }
    function mount() {
      if (mounted) return; mounted = true;
      if (!window.L) { fail(); return; }
      try {
        map = L.map(canvas, { scrollWheelZoom: false, attributionControl: true });
        var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        });
        tiles.addTo(map);
        var latlngs = stops.map(function (s) { return [s[1], s[2]]; });
        var MODES = { walk:{c:'#e86a17',d:null,label:'pěšky'}, run:{c:'#e86a17',d:'2 7',label:'běh'}, c1:{c:'#0097a7',d:'10 7',label:'vlak C1'}, train:{c:'#6a3df0',d:'10 7',label:'vlak'}, bus:{c:'#1a9e54',d:'10 7',label:'autobus'} };
        for (var k=0;k<stops.length-1;k++) {
          var mode = MODES[stops[k][5]] || MODES.walk;
          var seg = [latlngs[k], latlngs[k+1]];
          L.polyline(seg, { color:'#ffffff', weight:9, opacity:0.92, lineCap:'round' }).addTo(map);
          L.polyline(seg, { color:mode.c, weight:4.5, opacity:0.97, dashArray:mode.d, lineCap:'round' }).addTo(map)
            .bindTooltip(mode.label + ': ' + stops[k][0] + ' → ' + stops[k+1][0], {sticky:true});
        }
        var legend = L.control({position:'bottomleft'});
        legend.onAdd = function(){ var d=L.DomUtil.create('div','map-legend'); d.innerHTML='<span><i style="--c:#e86a17"></i>pěšky / běh</span><span><i style="--c:#0097a7"></i>vlak C1</span><span><i style="--c:#6a3df0"></i>vlak</span><span><i style="--c:#1a9e54"></i>autobus</span>'; return d; };
        legend.addTo(map);
        markers = stops.map(function (s, i) {
          var m = L.marker([s[1], s[2]], { icon: pinIcon(i, false), title: s[0], keyboard: true }).addTo(map);
          m.bindPopup('<strong>'+(i+1)+'. '+esc(s[0])+'</strong><br><em>'+esc(s[3])+'</em><br>'+esc(s[4])); m.on('click', function () { select(i, true); });
          return m;
        });
        map.fitBounds(L.latLngBounds(latlngs), { padding: [36, 36] });
        select(0, true);
        setTimeout(function () { map.invalidateSize(); map.fitBounds(L.latLngBounds(latlngs), { padding: [36, 36] }); }, 60);
      } catch (e) { fail(); }
    }
    // Mount lazily when the panel is actually visible (tab selected / scrolled to)
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { mount(); mo.disconnect(); } });
      }, { rootMargin: '200px' });
      mo.observe(canvas);
    } else { mount(); }
  });

  // Overview map: all five days, coloured by day, click leads to the chapter
  var overviewEl = document.getElementById('map-overview');
  if (overviewEl && window.L) {
    var DAY_META = [
      ['mon', '#9c512c', 'Pondělí · Přílet', '#den-pondeli'],
      ['tue', '#5f6d2f', 'Úterý · Caminito del Rey', '#den-utery'],
      ['wed', '#2e6f6a', 'Středa · Zahrada a moře', '#den-streda'],
      ['thu', '#7d4a5e', 'Čtvrtek · Nákup, běh a bílá vesnička', '#den-ctvrtek'],
      ['fri', '#44586e', 'Pátek · Domů', '#den-patek']
    ];
    var mountOverview = function () {
      try {
        var omap = L.map(overviewEl, { scrollWheelZoom: false, attributionControl: true });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(omap);
        var all = [];
        DAY_META.forEach(function (meta) {
          var stops = DAYS[meta[0]] || [];
          var latlngs = stops.map(function (st) { return [st[1], st[2]]; });
          all = all.concat(latlngs);
          L.polyline(latlngs, { color: '#ffffff', weight: 7, opacity: 0.9, lineCap: 'round' }).addTo(omap);
          L.polyline(latlngs, { color: meta[1], weight: 3.5, opacity: 0.95, lineCap: 'round' })
            .addTo(omap).bindTooltip(meta[2], { sticky: true });
          stops.forEach(function (st) {
            var m = L.marker([st[1], st[2]], {
              icon: L.divIcon({ className: 'pin-wrap', html: '<div class="overview-pin" style="background:' + meta[1] + '"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }),
              title: meta[2] + ': ' + st[0], keyboard: true
            }).addTo(omap);
            m.bindTooltip('<strong>' + esc(meta[2]) + '</strong><br>' + esc(st[0]));
            m.on('click', function () {
              var target = document.querySelector(meta[3]);
              if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
              history.replaceState(null, '', meta[3]);
            });
          });
        });
        var views = { coast: L.latLngBounds(window.innerWidth < 640 ? [[36.565, -4.605], [36.768, -4.375]] : [[36.555, -4.625], [36.775, -4.355]]), all: L.latLngBounds(all) };
        omap.fitBounds(views.coast, { padding: [30, 30] });
        setTimeout(function () { omap.invalidateSize(); omap.fitBounds(views.coast, { padding: [30, 30] }); }, 60);
        document.querySelectorAll('[data-overview-view]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            document.querySelectorAll('[data-overview-view]').forEach(function (b) {
              b.classList.toggle('is-on', b === btn);
              b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
            });
            omap.flyToBounds(views[btn.getAttribute('data-overview-view')], { padding: [30, 30], duration: reduced ? 0 : 0.65 });
          });
        });
      } catch (e) {
        overviewEl.innerHTML = '<p class="imap-fail" role="status">Mapa se nenačetla. Kapitoly dnů jsou v seznamu pod mapou.</p>';
      }
    };
    if ('IntersectionObserver' in window) {
      var oo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { mountOverview(); oo.disconnect(); } });
      }, { rootMargin: '200px' });
      oo.observe(overviewEl);
    } else { mountOverview(); }
  }
})();
