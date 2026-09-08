/* PabePabe — shared interactions (Camper Lab mirror build) */
(function () {
  'use strict';

  /* ---------- Cart state ---------- */
  const CART_KEY = 'pabe_cart_v1';

  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCart();
    updateBadge();
  }
  function cartCount() { return readCart().reduce((n, i) => n + i.qty, 0); }
  function cartSubtotal() {
    return readCart().reduce((sum, i) => {
      const p = productById(i.id);
      return p ? sum + p.price * i.qty : sum;
    }, 0);
  }

  function addToCart(id, variantName, qty) {
    qty = qty || 1;
    const p = productById(id);
    if (!p) return;
    const variant = variantName || (p.variants.find(v => v.available) || p.variants[0]).name;
    const items = readCart();
    const key = id + '::' + variant;
    const found = items.find(i => i.key === key);
    if (found) found.qty += qty;
    else items.push({ key, id, variant, qty });
    writeCart(items);
    openCart();
  }

  function setQty(key, qty) {
    let items = readCart();
    const it = items.find(i => i.key === key);
    if (!it) return;
    it.qty = qty;
    if (it.qty <= 0) items = items.filter(i => i.key !== key);
    writeCart(items);
  }

  function removeItem(key) {
    writeCart(readCart().filter(i => i.key !== key));
  }

  function updateBadge() {
    const n = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(b => {
      b.textContent = n > 0 ? '(' + n + ')' : '';
    });
  }

  /* ---------- Cart drawer rendering ---------- */
  const cartEl = document.getElementById('cart');
  const overlayEl = document.getElementById('overlay');

  function renderCart() {
    if (!cartEl) return;
    const items = readCart();
    const list = cartEl.querySelector('.cart__items');
    const empty = cartEl.querySelector('.cart__empty');
    const foot = cartEl.querySelector('.cart__foot');
    const upsell = cartEl.querySelector('.cart__upsell');
    const countSpan = cartEl.querySelector('.cart__head span');

    countSpan.textContent = '(' + cartCount() + ')';

    if (!items.length) {
      list.innerHTML = '';
      empty.classList.add('on');
      foot.style.display = 'none';
      upsell.style.display = 'none';
      renderShipBar(0);
      return;
    }
    empty.classList.remove('on');
    foot.style.display = '';
    upsell.style.display = '';

    list.innerHTML = items.map(i => {
      const p = productById(i.id);
      return `
        <div class="cart-item" data-key="${i.key}">
          <a href="product.html" aria-label="${p.name}">
            <img src="${p.img}" alt="${p.name}"${imgDims(p.img)}>
          </a>
          <div>
            <div class="cart-item__top">
              <div>
                <div class="cart-item__name">${p.name}</div>
                <div class="cart-item__variant">${i.variant}</div>
              </div>
              <div class="cart-item__price">${formatPrice(p.price * i.qty)}</div>
            </div>
            <div class="cart-item__row">
              <div class="qty">
                <button data-act="dec" aria-label="Decrease quantity">${iconMinus()}</button>
                <span>${i.qty}</span>
                <button data-act="inc" aria-label="Increase quantity">${iconPlus()}</button>
              </div>
              <button class="cart-item__remove" data-act="remove">Remove</button>
            </div>
          </div>
        </div>`;
    }).join('');

    cartEl.querySelector('.cart__subtotal').textContent = formatPrice(cartSubtotal());
    renderShipBar(cartSubtotal());
    renderUpsell();
  }

  function renderShipBar(subtotal) {
    const msg = cartEl.querySelector('.ship-bar__msg');
    const fill = cartEl.querySelector('.ship-bar__fill');
    const pct = Math.min(100, Math.round(subtotal / FREE_SHIPPING_THRESHOLD * 100));
    fill.style.width = pct + '%';
    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      msg.innerHTML = '<b>Free worldwide shipping.</b> The objects travel on us.';
    } else if (subtotal > 0) {
      msg.innerHTML = '<b>' + formatPrice(FREE_SHIPPING_THRESHOLD - subtotal) + '</b> away from free worldwide shipping.';
    } else {
      msg.innerHTML = 'Free worldwide shipping on orders over <b>' + formatPrice(FREE_SHIPPING_THRESHOLD) + '</b>.';
    }
  }

  function renderUpsell() {
    const box = cartEl.querySelector('.cart__upsell .pairs');
    if (!box) return;
    const inCart = new Set(readCart().map(i => i.id));
    const picks = PRODUCTS.filter(p => p.badge !== 'soldout' && !inCart.has(p.id))
      .sort((a, b) => a.price - b.price)
      .slice(0, 2);
    box.innerHTML = picks.map(p => `
      <div class="pair">
        <img src="${p.img}" alt="${p.name}"${imgDims(p.img)}>
        <div>
          <div class="pair__name">${p.name}</div>
          <div class="pair__price">${formatPrice(p.price)}</div>
        </div>
        <button class="pair__add" data-add="${p.id}" aria-label="Add ${p.name} to cart">${iconPlus()}</button>
      </div>`).join('');
  }

  function openCart() {
    renderCart();
    cartEl.inert = false;
    cartEl.classList.add('open');
    overlayEl.classList.add('on');
    document.body.classList.add('no-scroll');
  }
  function closeCart() {
    cartEl.classList.remove('open');
    cartEl.inert = true;
    overlayEl.classList.remove('on');
    document.body.classList.remove('no-scroll');
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add('on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
  }

  /* ---------- Icons ---------- */
  function iconPlus() { return '<svg viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5"/></svg>'; }
  function iconMinus() { return '<svg viewBox="0 0 12 12" fill="none"><path d="M1 6h10" stroke="currentColor" stroke-width="1.5"/></svg>'; }

  /* ---------- Global click delegation ---------- */
  document.addEventListener('click', function (e) {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      e.preventDefault();
      e.stopPropagation();
      addToCart(addBtn.getAttribute('data-add'), addBtn.getAttribute('data-variant'));
      return;
    }

    const qvBtn = e.target.closest('[data-quickview]');
    if (qvBtn) {
      e.preventDefault();
      e.stopPropagation();
      openQuickView(qvBtn.getAttribute('data-quickview'));
      return;
    }

    const cartAction = e.target.closest('.cart-item [data-act]');
    if (cartAction) {
      const key = cartAction.closest('.cart-item').getAttribute('data-key');
      const act = cartAction.getAttribute('data-act');
      const item = readCart().find(i => i.key === key);
      if (!item) return;
      if (act === 'inc') setQty(key, item.qty + 1);
      if (act === 'dec') setQty(key, item.qty - 1);
      if (act === 'remove') removeItem(key);
      return;
    }

    if (e.target.closest('[data-open-cart]')) { e.preventDefault(); openCart(); return; }
    if (e.target.closest('[data-close-cart]')) { closeCart(); return; }
    if (e.target.closest('[data-open-menu]')) { openMenu(); return; }
    if (e.target.closest('[data-close-menu]')) { closeMenu(); return; }
    if (e.target.closest('[data-open-search]')) { e.preventDefault(); openSearch(); return; }
    if (e.target.closest('[data-close-search]')) { closeSearch(); return; }
    if (e.target.closest('[data-close-qv]')) { closeQuickView(); return; }
    if (e.target.closest('[data-open-filters]')) { openFilters(); return; }
    if (e.target.closest('[data-close-filters]')) { closeFilters(); return; }
  });

  overlayEl && overlayEl.addEventListener('click', function () {
    closeCart();
    closeQuickView();
    closeFilters();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeCart(); closeMenu(); closeSearch(); closeQuickView(); closeFilters();
  });

  /* ---------- Mega menu (desktop hover, like Camper Lab) ---------- */
  const header = document.querySelector('.site-header');
  const megaTrigger = document.querySelector('.main-nav .has-mega');
  let megaTimer;
  if (header && megaTrigger && window.matchMedia('(hover: hover)').matches) {
    const openMega = () => { clearTimeout(megaTimer); header.classList.add('mega-open'); megaTrigger.classList.add('open'); };
    const closeMega = () => { megaTimer = setTimeout(() => { header.classList.remove('mega-open'); megaTrigger.classList.remove('open'); }, 140); };
    megaTrigger.addEventListener('mouseenter', openMega);
    header.addEventListener('mouseleave', closeMega);
    header.addEventListener('mouseenter', () => clearTimeout(megaTimer));
    megaTrigger.querySelector('a').addEventListener('click', e => {
      if (window.innerWidth >= 900 && !header.classList.contains('mega-open')) {
        e.preventDefault();
        openMega();
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  const mmenu = document.getElementById('mmenu');
  function openMenu() { mmenu.inert = false; mmenu.classList.add('open'); document.body.classList.add('no-scroll'); }
  function closeMenu() { mmenu.classList.remove('open'); mmenu.inert = true; document.body.classList.remove('no-scroll'); }

  // drill-down accordions
  document.querySelectorAll('.mmenu__acc-head').forEach(head => {
    head.addEventListener('click', () => {
      const acc = head.closest('.mmenu__acc');
      const body = acc.querySelector('.mmenu__acc-body');
      acc.classList.toggle('open');
      body.style.maxHeight = acc.classList.contains('open') ? body.scrollHeight + 'px' : '0px';
    });
  });

  /* ---------- Filter drawer ---------- */
  const fdrawer = document.getElementById('fdrawer');
  function openFilters() {
    if (!fdrawer) return;
    fdrawer.inert = false;
    fdrawer.classList.add('open');
    overlayEl.classList.add('on');
    document.body.classList.add('no-scroll');
  }
  function closeFilters() {
    if (!fdrawer) return;
    fdrawer.classList.remove('open');
    fdrawer.inert = true;
    if (!cartEl || !cartEl.classList.contains('open')) {
      overlayEl && overlayEl.classList.remove('on');
      document.body.classList.remove('no-scroll');
    }
  }

  /* ---------- Search ---------- */
  const searchEl = document.getElementById('search');
  const searchInput = searchEl && searchEl.querySelector('input');
  const searchResults = searchEl && searchEl.querySelector('.search__results');
  const searchMeta = searchEl && searchEl.querySelector('.search__meta');
  const searchTags = searchEl && searchEl.querySelector('.search__tags');

  function openSearch() {
    searchEl.inert = false;
    searchEl.classList.add('open');
    document.body.classList.add('no-scroll');
    setTimeout(() => searchInput.focus(), 80);
    renderSearch('');
  }
  function closeSearch() {
    searchEl.classList.remove('open');
    searchEl.inert = true;
    document.body.classList.remove('no-scroll');
    if (searchInput) searchInput.value = '';
  }

  function renderSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) {
      searchMeta.textContent = 'Popular right now';
      searchTags.style.display = '';
      const picks = PRODUCTS.filter(p => p.badge === 'new').concat(PRODUCTS.filter(p => p.id === 'knob-bag-large')).slice(0, 4);
      searchResults.innerHTML = picks.map(searchCard).join('');
      return;
    }
    searchTags.style.display = 'none';
    const hits = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      SERIES[p.series].name.toLowerCase().includes(q) ||
      p.colorTags.some(c => c.includes(q))
    );
    searchMeta.textContent = hits.length
      ? hits.length + ' result' + (hits.length > 1 ? 's' : '')
      : 'Nothing found. That object may not exist yet — try “knob”, “boot” or “socket”.';
    searchResults.innerHTML = hits.map(searchCard).join('');
  }

  /* Orbit stars: 4 cream four-point stars on a slow elliptical orbit around
     the product image. The squash+spin+counter-spin construction keeps each
     star upright and undistorted while its center travels the ellipse.
     Angle offset and period vary per card so no two cards share a rhythm. */
  const ORBIT_SVG = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2c.7 5.3 4 8.6 10 10-6 1.4-9.3 4.7-10 10-.7-5.3-4-8.6-10-10 6-1.4 9.3-4.7 10-10z" fill="currentColor"/></svg>';
  function orbitStars(id) {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    const dur = (6.4 + (h % 15) / 10).toFixed(1) + 's';        // 6.4–7.8s
    const base = h % 60;                                        // angle offset
    const stars = [[0, 1, .95], [103, .7, .6], [198, .85, .8], [291, .62, .55]];
    return '<span class="orbit" aria-hidden="true"><span class="orbit__ellipse">' +
      '<span class="orbit__spin" style="--dur:' + dur + '">' +
      stars.map(s =>
        '<span class="orbit__arm" style="--a:' + (s[0] + base) + 'deg">' +
        '<span class="orbit__star" style="--s:' + s[1] + ';--o:' + s[2] + '">' + ORBIT_SVG + '</span></span>'
      ).join('') +
      '</span></span></span>';
  }

  function searchCard(p) {
    return `
      <a class="card ${p.badge === 'soldout' ? 'is-soldout' : ''} ${p.night ? 'card--night' : ''}" href="product.html">
        <div class="card__media">
          <img class="img-a" src="${p.img}" alt="${p.name} — ${SERIES[p.series].name}" loading="lazy" decoding="async"${imgDims(p.img)}>
          ${p.night ? orbitStars(p.id) : ''}
        </div>
        <div class="card__dashes"><i class="on"></i><i></i></div>
        <div class="card__name">${p.name}</div>
        <div class="card__price">${formatPrice(p.price)}</div>
      </a>`;
  }

  searchInput && searchInput.addEventListener('input', e => renderSearch(e.target.value));
  searchTags && searchTags.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    searchInput.value = b.textContent.trim();
    renderSearch(searchInput.value);
    searchInput.focus();
  });

  /* ---------- Quick view ---------- */
  const qvEl = document.getElementById('qv');
  let qvVariant = null;

  function openQuickView(id) {
    const p = productById(id);
    if (!p || !qvEl) return;
    qvVariant = (p.variants.find(v => v.available) || p.variants[0]).name;

    qvEl.querySelector('.qv__series').textContent = SERIES[p.series].name;
    qvEl.querySelector('.qv__title').textContent = p.name;
    qvEl.querySelector('.qv__price').textContent = formatPrice(p.price);
    qvEl.querySelector('.qv__desc').textContent = p.desc;

    const imgs = [p.img, p.img2].filter(Boolean);
    const main = qvEl.querySelector('.qv__media img');
    main.src = imgs[0];
    main.alt = p.name;
    const md = IMG_DIMS[imgs[0]];
    if (md) { main.width = md[0]; main.height = md[1]; }
    qvEl.querySelector('.qv__thumbs').innerHTML = imgs.map((src, i) =>
      `<button class="${i === 0 ? 'on' : ''}" data-img="${src}"><img src="${src}" alt=""${imgDims(src)}></button>`).join('');

    qvEl.querySelector('.pills').innerHTML = p.variants.map(v =>
      `<button class="pill ${v.name === qvVariant ? 'on' : ''} ${v.available ? '' : 'soldout'}" data-v="${v.name}">${v.name}</button>`).join('');

    const atc = qvEl.querySelector('[data-qv-add]');
    if (p.badge === 'soldout') {
      atc.textContent = 'Sold out';
      atc.setAttribute('disabled', '');
    } else {
      atc.textContent = 'Add to cart — ' + formatPrice(p.price);
      atc.removeAttribute('disabled');
    }
    atc.setAttribute('data-qv-add', p.id);

    qvEl.classList.add('open');
    overlayEl.classList.add('on');
    document.body.classList.add('no-scroll');
  }

  function closeQuickView() {
    if (!qvEl) return;
    qvEl.classList.remove('open');
    if (!cartEl.classList.contains('open')) {
      overlayEl.classList.remove('on');
      document.body.classList.remove('no-scroll');
    }
  }

  qvEl && qvEl.addEventListener('click', function (e) {
    const thumb = e.target.closest('.qv__thumbs button');
    if (thumb) {
      qvEl.querySelectorAll('.qv__thumbs button').forEach(b => b.classList.remove('on'));
      thumb.classList.add('on');
      const mainImg = qvEl.querySelector('.qv__media img');
      const src = thumb.getAttribute('data-img');
      mainImg.src = src;
      const td = IMG_DIMS[src];
      if (td) { mainImg.width = td[0]; mainImg.height = td[1]; }
      return;
    }
    const pill = e.target.closest('.pill');
    if (pill && !pill.classList.contains('soldout')) {
      qvEl.querySelectorAll('.pill').forEach(b => b.classList.remove('on'));
      pill.classList.add('on');
      qvVariant = pill.getAttribute('data-v');
      return;
    }
    const add = e.target.closest('[data-qv-add]');
    if (add && !add.hasAttribute('disabled')) {
      addToCart(add.getAttribute('data-qv-add'), qvVariant);
      closeQuickView();
    }
  });

  /* ---------- Announcement bar rotation (3 messages, 5s) ---------- */
  const announce = document.getElementById('announce');
  if (announce) {
    const msgs = announce.querySelectorAll('span');
    if (msgs.length > 1) {
      let ai = 0;
      msgs[0].classList.add('on');
      setInterval(() => {
        msgs[ai].classList.remove('on');
        ai = (ai + 1) % msgs.length;
        msgs[ai].classList.add('on');
      }, 5000);
    } else if (msgs.length === 1) {
      msgs[0].classList.add('on');
    }
  }

  /* ---------- Newsletter ---------- */
  document.querySelectorAll('[data-newsletter]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (!input.value || !input.value.includes('@')) {
        input.focus();
        return;
      }
      form.reset();
      const ok = form.parentElement.querySelector('.ok');
      ok && ok.classList.add('on');
      toast('You are on the list. One email when it matters.');
    });
  });

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  }

  /* ---------- Card renderer (Camper Lab anatomy) ----------
     opts.eager: load the primary image immediately (above-the-fold rows);
     opts.priority: fetchpriority=high on the primary image (the LCP card). */
  window.renderCard = function (p, opts) {
    opts = opts || {};
    const soldout = p.badge === 'soldout';
    const badge = p.badge === 'new'
      ? '<span class="card__badge">New</span>'
      : soldout ? '<span class="card__badge card__badge--soldout">Sold out</span>' : '';
    const imgs = [p.img, p.img2].filter(Boolean);
    const dashes = imgs.length > 1
      ? `<div class="card__dashes"><i class="on"></i>${'<i></i>'.repeat(imgs.length - 1)}</div>`
      : '<div class="card__dashes"><i class="on"></i><i></i></div>';
    const aLoading = opts.eager ? '' : ' loading="lazy"';
    const aPriority = opts.priority ? ' fetchpriority="high"' : '';
    const aDecoding = opts.priority ? '' : ' decoding="async"';
    // hover quick-shop row: colour variants (mirrors their size run)
    const quick = soldout ? '' : `
      <div class="card__quick">
        ${p.variants.map(v => `<button class="${v.available ? '' : 'soldout'}" data-add="${p.id}" data-variant="${v.name}">${v.name}</button>`).join('')}
        <button class="card__qv" data-quickview="${p.id}">Quick view</button>
      </div>`;
    return `
      <a class="card ${soldout ? 'is-soldout' : ''} ${p.img2 ? '' : 'no-swap'} ${p.night ? 'card--night' : ''}" href="product.html" data-id="${p.id}">
        <div class="card__media">
          ${badge}
          <img class="img-a" src="${p.img}" alt="${p.name} — ${SERIES[p.series].name}"${aLoading}${aPriority}${aDecoding}${imgDims(p.img)}>
          ${p.img2 ? `<img class="img-b" src="${p.img2}" alt="" loading="lazy" decoding="async" fetchpriority="low"${imgDims(p.img2)}>` : ''}
          ${p.night ? orbitStars(p.id) : ''}
        </div>
        ${dashes}
        <div class="card__name">${p.name}</div>
        <div class="card__price">${formatPrice(p.price)}</div>
        ${quick}
      </a>`;
  };

  /* ---------- Orbit stars on touch (tap shows one slow revolution) ---------- */
  const reduceMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduceMotionMQ.matches) {
    document.addEventListener('touchstart', function (e) {
      const card = e.target.closest('.card--night');
      if (!card) return;
      card.classList.add('stars-on');
      clearTimeout(card._orbitT);
      card._orbitT = setTimeout(() => card.classList.remove('stars-on'), 4000);
    }, { passive: true });
  }

  /* ---------- Scroll parallax (rAF-throttled, transform-based) ---------- */
  (function initParallax() {
    const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)');
    if (reduceMotionMQ.matches || coarsePointer.matches) return;

    const els = Array.from(document.querySelectorAll('[data-parallax]')).map(el => ({
      el,
      speed: parseFloat(el.getAttribute('data-parallax')) || .1,
      host: el.closest('[data-parallax-host]') || el.parentElement,
    }));
    if (!els.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight;
      for (const item of els) {
        const r = item.host.getBoundingClientRect();
        if (r.bottom < -120 || r.top > vh + 120) continue;
        const delta = (r.top + r.height / 2) - vh / 2;
        const maxT = item.el.tagName === 'IMG' ? r.height * 0.06 : 22;
        const y = Math.max(-maxT, Math.min(maxT, -delta * item.speed));
        item.el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(1.06)';
      }
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  })();

  /* ---------- Stockist marquee: coverage + whole-pixel width ----------
     Two guarantees the CSS alone cannot make:
     1. Coverage — the -50% wrap is seamless only while one half of the
        track is at least viewport-wide, otherwise a blank gap enters
        before the wrap. The six names are ~1.1k px, so on wide screens
        the authored pair is doubled (always in identical halves, so
        -50% stays an exact multiple of the row width).
     2. Whole pixels — text widths are fractional; snapping every row
        to the same integer width makes the 100% keyframe land on exact
        device pixels, so the wrap frame is pixel-identical to t=0.
     Skipped for reduced motion: the static centered row keeps its
     fluid 100% width and the authored two rows. */
  (function () {
    const tracks = document.querySelectorAll('.stockists__track');
    if (!tracks.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    tracks.forEach(track => {
      const pristine = track.innerHTML;
      function build() {
        track.innerHTML = pristine;
        let half = track.scrollWidth / 2;
        const need = track.parentElement.clientWidth;
        while (half < need && half < 8192) {
          track.innerHTML += track.innerHTML;
          half *= 2;
        }
        const rows = track.querySelectorAll('.stockists__row');
        rows.forEach((r, i) => {
          r.style.width = '';
          if (i > 0) r.setAttribute('aria-hidden', 'true');
        });
        const w = Math.ceil(rows[0].getBoundingClientRect().width);
        rows.forEach(r => { r.style.width = w + 'px'; });
      }
      build();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
      window.addEventListener('resize', build);
    });
  })();

  /* ---------- Init ---------- */
  updateBadge();
  renderCart();
})();
