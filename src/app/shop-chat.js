/**
 * Prewritten shop answers. No network calls.
 * Gallery facts: src/data/site.js and src/about.html#visit.
 * Shipping: src/about.html#shipping. Restock: product page note and footer list.
 * Colours: visible catalog variants for the open product.
 */
import { SITE } from '../data/site.js';
import { html } from '../lib/format.js';

const TOPICS = [
  {
    id: 'shipping',
    label: 'Shipping time',
    test: /\b(ship(?:ping|s|ped)?|deliver(?:y|ed|ies|s)?|dispatch(?:ed)?|postage|transit)\b/i,
  },
  {
    id: 'hours',
    label: 'Store hours',
    test: /\b(hours?|opening hours|what time|when (?:are|do) you open)\b/i,
  },
  {
    id: 'location',
    label: 'Location',
    test: /\b(where|address|location|staunton|gallery|directions|find you)\b/i,
  },
  {
    id: 'restock',
    label: 'Restock',
    test: /\b(restocks?|sold out|back in stock|in stock again)\b/i,
  },
  {
    id: 'colors',
    label: 'Colours',
    test: /\b(colou?rs?)\b/i,
  },
];

const SHOP_PAGES = new Set(['home', 'shop', 'series']);

function joinList(items) {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`;
}

function matchTopic(text) {
  const found = TOPICS.find(topic => topic.test.test(text));
  return found ? found.id : null;
}

function currentProduct(getProduct) {
  if (!document.querySelector('[data-pdp]')) return null;
  const id = new URLSearchParams(location.search).get('id');
  return id ? getProduct(id) : null;
}

function selectedVariant(product) {
  const checked = document.querySelector('[data-pdp] input[name="variant"]:checked');
  if (checked) {
    const found = product.variants.find(v => String(v.id) === checked.value);
    if (found) return found;
  }
  return product.variants.find(v => v.available && !v.preorder)
    ?? product.variants.find(v => v.available)
    ?? product.variants[0]
    ?? null;
}

function shippingAnswer(product) {
  const parts = [
    'Orders are dispatched from China and tracked worldwide. Shipping costs are calculated at checkout.',
    'Made-to-order and preorder objects show their ship window on the product page.',
    'The site does not list a transit time.',
  ];
  if (!product) return parts.join(' ');
  const variant = selectedVariant(product);
  if (variant?.available && variant.preorder) {
    parts.push(variant.shipWindow
      ? `${variant.name} is a preorder on this page and ships ${variant.shipWindow}.`
      : `${variant.name} is a preorder on this page. No ship date is listed.`);
  } else if (variant?.available && product.leadTime) {
    parts.push(`This page says: ${product.leadTime}.`);
  }
  return parts.join(' ');
}

function hoursAnswer() {
  return `${SITE.gallery.name} is open ${SITE.gallery.hours}. Only by appointment.`;
}

function locationAnswer() {
  return `${SITE.gallery.name}, ${SITE.gallery.address}.`;
}

function restockAnswer(product) {
  const listed = 'A sold-out object returns only when its page says it is available. Restocks are announced on the mailing list. No restock date is listed.';
  if (!product) return listed;
  const variant = selectedVariant(product);
  if (variant && !variant.available) {
    return `This page says this object has left the room. ${listed}`;
  }
  return listed;
}

function colourState(variants) {
  if (variants.some(v => v.available && !v.preorder)) return 'available';
  if (variants.some(v => v.available && v.preorder)) return 'preorder';
  return 'sold out';
}

function colorsAnswer(product) {
  if (!product) {
    return 'Colours are listed on each object page. They are not the same from one object to the next.';
  }
  const index = product.optionNames.indexOf('Colour');
  if (index === -1) return `${product.name} does not list a colour on this page.`;
  const groups = new Map();
  for (const variant of product.variants) {
    const name = variant.options[index];
    if (!name) continue;
    const list = groups.get(name) ?? [];
    list.push(variant);
    groups.set(name, list);
  }
  if (!groups.size) return `${product.name} does not list a colour on this page.`;
  const parts = [...groups.entries()].map(([name, variants]) => `${name} (${colourState(variants)})`);
  return `${product.name} lists ${joinList(parts)}.`;
}

function fallbackAnswer() {
  const labels = joinList(TOPICS.map(topic => topic.label.toLowerCase()));
  return `I can only answer the questions listed here: ${labels}.`;
}

function paperSource() {
  if (document.documentElement.dataset.page === 'home') {
    return document.querySelector('.home-section') || document.body;
  }
  return document.body;
}

function applyPaper(panel) {
  const bg = getComputedStyle(paperSource()).backgroundColor;
  if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') return;
  panel.style.backgroundColor = bg;
}

/* Homepage only: stay off the door, and appear as soon as the shop
   itself is on screen. Collection, product, and series leave it visible. */
function watchShop(root, onHide) {
  const sections = [...document.querySelectorAll('[data-shop-open], section[data-story-section="commerce"]')];
  if (!sections.length || typeof IntersectionObserver !== 'function') {
    root.hidden = false;
    return;
  }
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    const on = visible.size > 0;
    root.hidden = !on;
    if (!on) onHide();
  }, { threshold: 0.12 });
  for (const section of sections) observer.observe(section);
}

function watchBuybar(root) {
  const attach = () => {
    const bar = document.querySelector('[data-buybar]');
    if (!bar || bar.dataset.chatLift) return;
    bar.dataset.chatLift = '1';
    const sync = () => {
      if (!bar.classList.contains('is-on')) {
        root.style.removeProperty('--shop-chat-bottom');
        return;
      }
      const lift = Math.ceil(bar.getBoundingClientRect().height) + 12;
      root.style.setProperty('--shop-chat-bottom', `${lift}px`);
    };
    new MutationObserver(sync).observe(bar, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', sync);
    sync();
  };
  attach();
  queueMicrotask(attach);
}

function mount(getProduct) {
  if (document.querySelector('[data-shop-chat]')) return;

  const root = document.createElement('div');
  root.className = 'shop-chat';
  root.dataset.shopChat = '';
  if (document.documentElement.dataset.page === 'home') root.hidden = true;

  root.innerHTML = `
    <div class="shop-chat__panel" id="shop-chat-panel" role="dialog" aria-labelledby="shop-chat-title" hidden tabindex="-1" data-panel>
      <div class="shop-chat__bar">
        <h2 class="shop-chat__label" id="shop-chat-title">Ask the shop</h2>
        <button class="shop-chat__close" type="button" data-close-chat>Close</button>
      </div>
      <div class="shop-chat__log" data-log></div>
      <div class="shop-chat__asks" role="group" aria-label="Suggested questions" data-asks></div>
      <form class="shop-chat__form" data-form>
        <label class="visually-hidden" for="shop-chat-input">Ask a question</label>
        <input class="shop-chat__input" id="shop-chat-input" type="text" autocomplete="off" placeholder="Ask a question" data-input>
        <button class="shop-chat__send" type="submit">Send</button>
      </form>
      <p class="visually-hidden" data-status aria-live="polite"></p>
    </div>
    <button class="shop-chat__open" type="button" aria-expanded="false" aria-controls="shop-chat-panel" aria-label="Chat with the shop" data-open-chat>
      <svg class="shop-chat__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M5 4.75h14c1.24 0 2.25 1.01 2.25 2.25v7.5c0 1.24-1.01 2.25-2.25 2.25h-6.15L7.2 20.6a.7.7 0 0 1-1.1-.5v-3.35H5c-1.24 0-2.25-1.01-2.25-2.25V7c0-1.24 1.01-2.25 2.25-2.25Z"/>
      </svg>
      <span class="shop-chat__word">Chat</span>
    </button>
  `;

  const panel = root.querySelector('[data-panel]');
  const opener = root.querySelector('[data-open-chat]');
  const log = root.querySelector('[data-log]');
  const status = root.querySelector('[data-status]');
  const input = root.querySelector('[data-input]');
  const asks = root.querySelector('[data-asks]');
  let open = false;

  const answerFor = {
    shipping: () => shippingAnswer(currentProduct(getProduct)),
    hours: () => hoursAnswer(),
    location: () => locationAnswer(),
    restock: () => restockAnswer(currentProduct(getProduct)),
    colors: () => colorsAnswer(currentProduct(getProduct)),
  };

  function close({ restore = true } = {}) {
    if (!open) return;
    open = false;
    panel.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    if (restore) opener.focus({ preventScroll: true });
  }

  function openPanel() {
    applyPaper(panel);
    panel.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    open = true;
    panel.focus({ preventScroll: true });
  }

  function reply(question, id) {
    const answer = id ? answerFor[id]() : fallbackAnswer();
    log.insertAdjacentHTML('beforeend', html`
      <p class="shop-chat__msg shop-chat__msg--you">${question}</p>
      <p class="shop-chat__msg">${answer}</p>
    `);
    log.scrollTop = log.scrollHeight;
    status.textContent = '';
    status.textContent = answer;
  }

  for (const topic of TOPICS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shop-chat__ask';
    button.textContent = topic.label;
    button.addEventListener('click', () => reply(topic.label, topic.id));
    asks.append(button);
  }

  opener.addEventListener('click', () => {
    if (open) close();
    else openPanel();
  });
  root.querySelector('[data-close-chat]').addEventListener('click', () => close());
  root.querySelector('[data-form]').addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    reply(text, matchTopic(text));
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !open) return;
    if (document.body.classList.contains('is-locked')) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }, true);

  document.body.append(root);
  watchBuybar(root);
  if (document.documentElement.dataset.page === 'home') watchShop(root, () => close({ restore: false }));
  else applyPaper(panel);
}

export function initShopChat() {
  const page = document.documentElement.dataset.page;
  if (!SHOP_PAGES.has(page)) return;
  import('../lib/catalog.js').then(({ getProduct }) => mount(getProduct));
}
