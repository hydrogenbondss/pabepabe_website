/**
 * Mailing list signup is handed to Shopify's customer form (the same list
 * the store already uses). Opens in a new tab because Shopify may ask for
 * a captcha.
 */
import { SITE } from '../data/site.js';

export function initNewsletter() {
  document.querySelectorAll('[data-newsletter]').forEach(form => {
    const msg = form.parentElement.querySelector('[data-newsletter-msg]');
    form.action = new URL('/contact#contact_form', SITE.store).toString();
    form.method = 'post';
    form.target = '_blank';
    for (const [name, value] of [['form_type', 'customer'], ['utf8', '✓'], ['contact[tags]', 'newsletter']]) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.append(input);
    }
    const email = form.querySelector('input[type=email]');
    email.name = 'contact[email]';
    form.addEventListener('submit', e => {
      if (!email.value.includes('@') || !email.checkValidity()) {
        e.preventDefault();
        msg.textContent = 'That address looks incomplete.';
        email.focus();
        return;
      }
      msg.textContent = 'Confirming with the store in a new tab.';
      setTimeout(() => form.reset(), 100);
    });
  });
}
