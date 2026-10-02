/**
 * Shop chat. Questions go to /api/chat, which calls the model on the server.
 * With no key configured, the panel says so. It does not answer from a list.
 */
import { formatPrice } from '../lib/format.js';

const PAGES = new Set(['home', 'shop', 'series', 'about']);
const UNAVAILABLE = 'The shop chat is unavailable. No language model is connected.';
const FAILED = 'The shop chat could not get a reply.';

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

function colourFacts(product) {
  const index = product.optionNames.indexOf('Colour');
  if (index === -1) return [];
  const groups = new Map();
  for (const variant of product.variants) {
    const name = variant.options[index];
    if (!name) continue;
    const list = groups.get(name) ?? [];
    list.push(variant);
    groups.set(name, list);
  }
  return [...groups.entries()].map(([name, variants]) => {
    const inStock = variants.some(v => v.available && !v.preorder);
    const preorder = variants.find(v => v.available && v.preorder);
    return {
      name,
      available: inStock || Boolean(preorder),
      preorder: !inStock && Boolean(preorder),
      shipWindow: preorder?.shipWindow ?? null,
    };
  });
}

function pageContext(getProduct) {
  const product = currentProduct(getProduct);
  if (!product) return null;
  const variant = selectedVariant(product);
  return {
    name: product.name,
    price: variant ? formatPrice(variant.priceCents) : product.priceLabel,
    colours: colourFacts(product),
    availability: product.availability?.label ?? '',
    leadTime: product.leadTime,
    selected: variant ? {
      name: variant.name,
      price: formatPrice(variant.priceCents),
      available: variant.available,
      preorder: variant.preorder,
      shipWindow: variant.shipWindow,
    } : null,
  };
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
   itself is on screen. Collection, product, series, and about leave it visible. */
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
      <p class="shop-chat__down" data-down hidden></p>
      <div class="shop-chat__log" data-log></div>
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
  const form = root.querySelector('[data-form]');
  const down = root.querySelector('[data-down]');
  const history = [];
  let open = false;
  let pending = false;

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

  function say(text) {
    status.textContent = '';
    status.textContent = text;
  }

  async function ask(question) {
    const you = document.createElement('p');
    you.className = 'shop-chat__msg shop-chat__msg--you';
    you.textContent = question;
    log.append(you);
    const wait = document.createElement('p');
    wait.className = 'shop-chat__msg shop-chat__msg--wait';
    wait.textContent = '…';
    log.append(wait);
    log.scrollTop = log.scrollHeight;
    pending = true;
    input.disabled = true;
    form.querySelector('[type="submit"]').disabled = true;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          history,
          page: pageContext(getProduct),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 503 || data.error === 'unavailable') {
        wait.remove();
        down.hidden = false;
        down.textContent = UNAVAILABLE;
        say(UNAVAILABLE);
        return;
      }
      if (!response.ok || typeof data.reply !== 'string' || !data.reply) {
        wait.textContent = FAILED;
        say(FAILED);
        return;
      }
      down.hidden = true;
      wait.textContent = data.reply;
      wait.classList.remove('shop-chat__msg--wait');
      history.push({ role: 'user', content: question }, { role: 'assistant', content: data.reply });
      if (history.length > 8) history.splice(0, history.length - 8);
      say(data.reply);
    } catch {
      wait.textContent = FAILED;
      say(FAILED);
    } finally {
      pending = false;
      input.disabled = false;
      form.querySelector('[type="submit"]').disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  }

  opener.addEventListener('click', () => {
    if (open) close();
    else openPanel();
  });
  root.querySelector('[data-close-chat]').addEventListener('click', () => close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || pending) return;
    input.value = '';
    ask(text);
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
  if (!PAGES.has(page)) return;
  import('../lib/catalog.js').then(({ getProduct }) => mount(getProduct));
}
