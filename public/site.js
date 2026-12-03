/* iplstudio — presentation layer.
   Every auction rule, socket event and game screen lives in server.js and app.js.
   This file only runs the home page: menu, reveals, the demo lot, franchise
   tiles and the player cards. */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtLakhs = (l) => (l >= 100 ? `₹${(l / 100).toFixed(2)} Cr` : `₹${l}L`);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FRANCHISES = [
    { id: 'CSK', name: 'Chennai Super Kings', city: 'Chennai', color: '#F9CD05', text: '#111111' },
    { id: 'MI', name: 'Mumbai Indians', city: 'Mumbai', color: '#004BA0', text: '#FFFFFF' },
    { id: 'RCB', name: 'Royal Challengers Bengaluru', city: 'Bengaluru', color: '#D81B2A', text: '#FFFFFF' },
    { id: 'KKR', name: 'Kolkata Knight Riders', city: 'Kolkata', color: '#3A225D', text: '#F9CD05' },
    { id: 'SRH', name: 'Sunrisers Hyderabad', city: 'Hyderabad', color: '#F26522', text: '#111111' },
    { id: 'RR', name: 'Rajasthan Royals', city: 'Jaipur', color: '#EA1A85', text: '#FFFFFF' },
    { id: 'DC', name: 'Delhi Capitals', city: 'Delhi', color: '#0078BC', text: '#FFFFFF' },
    { id: 'PBKS', name: 'Punjab Kings', city: 'Mullanpur', color: '#DD1F2D', text: '#FFFFFF' },
    { id: 'GT', name: 'Gujarat Titans', city: 'Ahmedabad', color: '#1B2133', text: '#D4AF37' },
    { id: 'LSG', name: 'Lucknow Super Giants', city: 'Lucknow', color: '#0057E2', text: '#FFFFFF' }
  ];
  const TEAM = Object.fromEntries(FRANCHISES.map((f) => [f.id, f]));
  const ROLE_NAME = { BAT: 'Batter', BOWL: 'Bowler', AR: 'All-rounder', WK: 'Wicketkeeper' };

  /* ---------- Home state: marketing sections show only before a room is joined ---------- */
  const viewAuth = byId('viewAuth');
  const viewLanding = byId('viewLanding');
  let wasSignedIn = null;
  function syncHome() {
    const authOpen = !viewAuth.classList.contains('hidden');
    const landingOpen = !viewLanding.classList.contains('hidden');
    document.body.classList.toggle('on-home', authOpen || landingOpen);
    document.body.classList.toggle('signed-in', !authOpen);
    if (wasSignedIn === false && !authOpen) window.scrollTo({ top: 0, behavior: 'instant' });
    wasSignedIn = !authOpen;
    lot.sync();
  }

  // "#seat" links go to whichever seat is showing: the sign-in form or host/join.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#seat"]');
    if (!a) return;
    e.preventDefault();
    const target = viewAuth.classList.contains('hidden') ? byId('seat-in') : byId('seat');
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Nav hairline once scrolled ---------- */
  const topbar = byId('topbar');
  const onScroll = () => topbar.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Drawer ---------- */
  const drawer = byId('menuDrawer');
  const scrim = byId('menuScrim');
  const menuBtn = byId('btnMenu');
  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    scrim.classList.toggle('hidden', !open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
    if (open) byId('btnMenuClose').focus();
  }
  menuBtn.addEventListener('click', () => setDrawer(true));
  byId('btnMenuClose').addEventListener('click', () => setDrawer(false));
  scrim.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });
  drawer.querySelectorAll('a.drawer-link').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  /* ---------- Shortcuts wired to app.js controls ---------- */
  const wire = (sel, fn) => document.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { setDrawer(false); fn(); }));
  wire('[data-open-rules]', () => window.openRulesModal?.());
  wire('[data-open-register]', () => byId('btnRegister').click());
  wire('[data-open-terms]', () => window.openTermsModal?.(false));
  wire('[data-sign-out]', () => byId('btnSignOut').click());

  /* ---------- Scroll reveals + count-ups ---------- */
  function countUp(el) {
    const end = Number(el.dataset.count);
    if (!end || reduceMotion) return;
    const start = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    const observe = (root) => root.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
    observe(document);
    window.__ipsObserveReveals = observe;
  }

  /* ---------- Franchise tiles ---------- */
  const grid = byId('collectionGrid');
  function renderFranchises(players) {
    const ret = {};
    players.forEach((p) => { if (p.retainedBy) ret[p.retainedBy] = (ret[p.retainedBy] || 0) + 1; });
    grid.innerHTML = FRANCHISES.map((f) => `
      <a href="#seat" class="collection-tile reveal" style="--c:${f.color};--t:${f.text}">
        <span class="ct-swatch" aria-hidden="true"></span>
        <span class="ct-code">${f.id}</span>
        <span class="ct-meta">
          <span class="ct-name">${esc(f.name)}</span>
          <span class="ct-city">${esc(f.city)}${ret[f.id] ? ` · ${ret[f.id]} ex-players` : ''}</span>
        </span>
      </a>`).join('');
    window.__ipsObserveReveals?.(grid);
  }
  renderFranchises([]);

  /* ---------- Player cards ---------- */
  const carousel = byId('registerCarousel');
  const bar = byId('carouselBar');
  function updateBar() {
    const max = carousel.scrollWidth - carousel.clientWidth;
    const visible = carousel.clientWidth / Math.max(1, carousel.scrollWidth);
    const pos = max > 0 ? carousel.scrollLeft / max : 0;
    bar.style.width = `${Math.max(12, visible * 100)}%`;
    bar.style.transform = `translateX(${pos * (100 / Math.max(visible, 0.01) - 100)}%)`;
    byId('carouselPrev').disabled = carousel.scrollLeft <= 2;
    byId('carouselNext').disabled = carousel.scrollLeft >= max - 2;
  }
  const stepW = () => Math.max(260, carousel.clientWidth * 0.75);
  byId('carouselPrev').addEventListener('click', () => carousel.scrollBy({ left: -stepW(), behavior: 'smooth' }));
  byId('carouselNext').addEventListener('click', () => carousel.scrollBy({ left: stepW(), behavior: 'smooth' }));
  carousel.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar);

  const initialsOf = (name) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  function badgeFor(p) {
    if (p.set === 1) return '<span class="pc-badge">Marquee</span>';
    if (p.form === 'HOT') return '<span class="pc-badge">In form</span>';
    if (p.retainedBy) return `<span class="pc-badge soft">Ex-${esc(p.retainedBy)}</span>`;
    return '';
  }
  function renderCards(players) {
    carousel.innerHTML = players.map((p) => {
      const team = TEAM[p.retainedBy];
      return `
        <button type="button" class="pcard" data-name="${esc(p.name)}" style="--tint:${team ? team.color : '#8d8a82'}">
          <span class="pc-top">
            <span class="pc-ovr">${p.ovr}<small>OVR</small></span>
            ${badgeFor(p)}
          </span>
          <span class="pc-initials" aria-hidden="true">${esc(initialsOf(p.name))}</span>
          <span class="pc-body">
            <span class="pc-role">${ROLE_NAME[p.role] || esc(p.role)} &middot; ${esc(p.country)}${p.overseas ? ' &middot; OS' : ''}</span>
            <span class="pc-name">${esc(p.name)}</span>
            <span class="pc-foot"><span>Base price</span><strong>${fmtLakhs(p.basePrice)}</strong></span>
          </span>
        </button>`;
    }).join('');
    carousel.querySelectorAll('.pcard').forEach((el) =>
      el.addEventListener('click', () => window.openPlayerDetail?.(el.dataset.name))
    );
    requestAnimationFrame(updateBar);
  }

  /* ---------- Demo lot: a self-running auction using real players and the official slabs ---------- */
  const lot = (() => {
    const el = byId('heroLot');
    const $ = (id) => byId(id);
    const RING = 132;
    const CLOCK = 5;
    let pool = [], idx = 0, timer = null, running = false, visible = true, lotNo = 1;
    const slab = (l) => (l < 100 ? 5 : l < 200 ? 10 : l < 500 ? 20 : 25);

    function setClock(t) {
      $('lotTime').textContent = t;
      $('lotRing').style.strokeDashoffset = String(RING * (1 - t / CLOCK));
    }
    function setBid(lakhs, teamId) {
      const amt = $('lotBid');
      amt.textContent = fmtLakhs(lakhs);
      amt.classList.remove('bump'); void amt.offsetWidth; amt.classList.add('bump');
      const t = TEAM[teamId];
      $('lotBy').textContent = t ? `${t.name} lead` : 'Opening bid';
      if (t) {
        const feed = $('lotFeed');
        feed.insertAdjacentHTML('afterbegin', `<span class="lot-chip" style="--c:${t.color};--t:${t.text}"><b>${t.id}</b>${fmtLakhs(lakhs)}</span>`);
        while (feed.children.length > 4) feed.lastElementChild.remove();
      }
    }
    function show(p) {
      $('lotNo').textContent = `Lot ${String(lotNo).padStart(3, '0')}`;
      $('lotName').textContent = p.name;
      $('lotRole').textContent = `${ROLE_NAME[p.role] || p.role} · ${p.country}`;
      $('lotOvr').textContent = p.ovr;
      $('lotFeed').innerHTML = '';
      $('lotStamp').classList.remove('show');
      const t = TEAM[p.retainedBy];
      el.style.setProperty('--lot-tint', t ? t.color : 'transparent');
      $('lotBid').textContent = fmtLakhs(p.basePrice);
      $('lotBy').textContent = 'Opening bid';
      setClock(CLOCK);
    }
    function runLot() {
      if (!pool.length) return;
      const p = pool[idx % pool.length];
      show(p);
      let bid = p.basePrice, last = null, bids = 0, clock = CLOCK;
      const target = 6 + Math.floor(Math.random() * 8);
      const tick = () => {
        if (!running) return;
        if (bids < target) {
          let team;
          do { team = FRANCHISES[Math.floor(Math.random() * FRANCHISES.length)].id; } while (team === last);
          if (bids > 0) bid += slab(bid);
          last = team; bids++; clock = CLOCK;
          setBid(bid, team); setClock(clock);
          timer = setTimeout(tick, 650 + Math.random() * 450);
        } else if (clock > 0) {
          clock--; setClock(clock);
          timer = setTimeout(tick, 700);
        } else {
          $('lotStampTo').textContent = `to ${last} · ${fmtLakhs(bid)}`;
          $('lotStamp').classList.add('show');
          idx++; lotNo++;
          timer = setTimeout(runLot, 2400);
        }
      };
      timer = setTimeout(tick, 900);
    }
    function start() {
      if (running || !pool.length || reduceMotion) return;
      running = true; runLot();
    }
    function stop() { running = false; clearTimeout(timer); }
    function sync() {
      const heroShown = el && el.offsetParent !== null;
      if (heroShown && visible && !document.hidden) start(); else stop();
    }
    if (el && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }, { threshold: 0.2 }).observe(el);
    }
    document.addEventListener('visibilitychange', sync);
    return {
      load(players) {
        pool = players.slice(0, 16);
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        if (pool.length) show(pool[0]);
        sync();
      },
      sync
    };
  })();

  const obs = new MutationObserver(syncHome);
  [viewAuth, viewLanding].forEach((v) => obs.observe(v, { attributes: true, attributeFilter: ['class'] }));
  syncHome();

  fetch('/api/players')
    .then((r) => r.json())
    .then((data) => {
      const all = data.players || [];
      const top = all.slice().sort((a, b) => b.ovr - a.ovr);
      renderFranchises(all);
      renderCards(top.slice(0, 16));
      lot.load(top.slice(0, 24));
    })
    .catch(() => { carousel.innerHTML = '<p class="muted">Couldn&rsquo;t load the register right now.</p>'; });

  /* ---------- Seamless marquee ---------- */
  const band = byId('bandTrack');
  if (band) band.innerHTML += band.innerHTML;
})();
