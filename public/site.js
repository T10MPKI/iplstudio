/* iplstudio — presentation layer.
   Every auction rule, socket event and game screen lives in server.js and app.js.
   This file only runs the home page, the menu drawer and a few shortcuts. */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtLakhs = (l) => (l >= 100 ? `₹${(l / 100).toFixed(2)} Cr` : `₹${l}L`);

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
  const ROLE_NAME = { BAT: 'Batter', BOWL: 'Bowler', AR: 'All-rounder', WK: 'Wicketkeeper' };

  /* ---------- Home state: storefront shows only before a room is joined ---------- */
  const viewAuth = byId('viewAuth');
  const viewLanding = byId('viewLanding');
  let wasSignedIn = null;
  function syncHome() {
    const authOpen = !viewAuth.classList.contains('hidden');
    const landingOpen = !viewLanding.classList.contains('hidden');
    document.body.classList.toggle('on-home', authOpen || landingOpen);
    document.body.classList.toggle('signed-in', !authOpen);
    // Signing in hides the hero above the fold; start the signed-in home from the top.
    if (wasSignedIn === false && !authOpen) window.scrollTo({ top: 0, behavior: 'instant' });
    wasSignedIn = !authOpen;
  }
  const obs = new MutationObserver(syncHome);
  [viewAuth, viewLanding].forEach((el) => obs.observe(el, { attributes: true, attributeFilter: ['class'] }));
  syncHome();

  // "#seat" links go to whichever seat is showing: the sign-in form or the host/join panels.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#seat"]');
    if (!a) return;
    e.preventDefault();
    const target = viewAuth.classList.contains('hidden') ? byId('seat-in') : byId('seat');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- Nav rule once scrolled ---------- */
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

  /* ---------- Featured franchises ---------- */
  const grid = byId('collectionGrid');
  function renderFranchises(players) {
    const retained = {};
    players.forEach((p) => { if (p.retainedBy) retained[p.retainedBy] = (retained[p.retainedBy] || 0) + 1; });
    grid.innerHTML = FRANCHISES.map((f) => `
      <a href="#seat" class="collection-tile" style="--c:${f.color};--t:${f.text}">
        <span class="ct-code">${f.id}</span>
        <span class="ct-meta">
          <span class="ct-name">${esc(f.name)}</span>
          <span class="ct-city">${esc(f.city)}${retained[f.id] ? ` · ${retained[f.id]} ex-players in the pool` : ''}</span>
        </span>
      </a>`).join('');
  }
  renderFranchises([]);

  /* ---------- Player carousel ---------- */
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
  const step = () => Math.max(260, carousel.clientWidth * 0.8);
  byId('carouselPrev').addEventListener('click', () => carousel.scrollBy({ left: -step(), behavior: 'smooth' }));
  byId('carouselNext').addEventListener('click', () => carousel.scrollBy({ left: step(), behavior: 'smooth' }));
  carousel.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar);

  function badgeFor(p) {
    if (p.set === 1) return '<span class="tile-badge">Marquee</span>';
    if (p.form === 'HOT') return '<span class="tile-badge">In form</span>';
    if (p.retainedBy) return `<span class="tile-badge tile-badge-light">Ex-${esc(p.retainedBy)}</span>`;
    return '';
  }

  fetch('/api/players')
    .then((r) => r.json())
    .then((data) => {
      const all = data.players || [];
      renderFranchises(all);
      const top = all.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 18);
      carousel.innerHTML = top.map((p) => {
        const initials = p.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
        const team = FRANCHISES.find((f) => f.id === p.retainedBy);
        return `
          <button type="button" class="product" data-name="${esc(p.name)}">
            <span class="product-img" style="--tint:${team ? team.color : '#9a9a9a'}">
              ${badgeFor(p)}
              <span class="product-initials">${esc(initials)}</span>
              <span class="product-role">${ROLE_NAME[p.role] || esc(p.role)}${p.overseas ? ' · Overseas' : ''}</span>
            </span>
            <span class="product-row">
              <span class="product-name">${esc(p.name)}</span>
              <span class="product-rating">${p.ovr} <span class="star">&#9733;</span></span>
            </span>
            <span class="product-price"><strong>${fmtLakhs(p.basePrice)}</strong> <span class="muted">base &middot; ${esc(p.country)}</span></span>
          </button>`;
      }).join('');
      carousel.querySelectorAll('.product').forEach((el) =>
        el.addEventListener('click', () => window.openPlayerDetail?.(el.dataset.name))
      );
      requestAnimationFrame(updateBar);
    })
    .catch(() => { carousel.innerHTML = '<p class="muted">Couldn&rsquo;t load the register right now.</p>'; });

  /* ---------- Seamless marquees: duplicate the track once ---------- */
  ['announceTrack', 'bandTrack'].forEach((id) => {
    const t = byId(id);
    if (t) t.innerHTML += t.innerHTML;
  });
})();
