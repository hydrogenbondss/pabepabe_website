import { FormEvent, useEffect, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { CURRENCY_OPTIONS, formatCurrencyPrice, PRODUCT_CATALOG } from '../data/catalog';
import { CartLineItem, CurrencyCode, LegalDocId } from '../types/store';
import { FULL_BLEED_STUDIO_URLS } from '../utils/catalogHelpers';
import { createIdempotencyKey, isValidEmail, sanitizeEmailInput } from '../utils/sanitize';
import { PaymentMethodsBar } from './PaymentMethodsBar';

interface ShoppingBagDrawerProps {
  open: boolean;
  items: CartLineItem[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onClearBag: () => void;
  onClose: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
}

export function ShoppingBagDrawer({
  open,
  items,
  currency,
  onChangeCurrency,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onClose,
  onOpenLegal,
}: ShoppingBagDrawerProps) {
  const [customerEmail, setCustomerEmail] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const resolvedLines = items
    .map((line) => {
      const product = PRODUCT_CATALOG.find((p) => p.id === line.productId);
      const variant = product?.variants.find((v) => v.id === line.variantId);
      if (!product || !variant) return null;
      return { line, product, variant };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotalHkd = resolvedLines.reduce(
    (sum, entry) =>
      sum + (entry.variant.priceHkd || entry.product.priceHkd) * entry.line.quantity,
    0
  );

  const freeShippingThresholdHkd = 3000;
  const remainingForFreeShipping = Math.max(0, freeShippingThresholdHkd - subtotalHkd);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setCheckoutError('');
    const cleanEmail = sanitizeEmailInput(customerEmail);
    if (!isValidEmail(cleanEmail)) {
      setCheckoutError('Enter a valid email address for your inquiry reference.');
      return;
    }
    if (!consentChecked) {
      setCheckoutError('Please confirm the Terms & Privacy Policy before submitting.');
      return;
    }
    setSubmitting(true);
    const idempotency = createIdempotencyKey('order').slice(-6).toUpperCase();
    setOrderConfirmed(`PB-${idempotency}`);
    onClearBag();
    setCustomerEmail('');
    setConsentChecked(false);
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[440px] flex-col border-l bg-white shadow-2xl pb-[env(safe-area-inset-bottom)]"
        style={{ borderColor: 'var(--pb-border)' }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          const endX = e.changedTouches[0]?.clientX ?? null;
          if (startX !== null && endX !== null && endX - startX > 85) {
            onClose();
          }
          touchStartXRef.current = null;
        }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-6 py-4"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <h2 className="font-display text-base font-normal text-[var(--pb-accent)]">
            Your Cart ({resolvedLines.reduce((acc, row) => acc + row.line.quantity, 0)})
          </h2>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="border bg-white px-3 py-1.5 text-xs text-[var(--pb-accent)] focus:outline-none focus:border-[var(--pb-accent)] cursor-pointer max-w-[165px]"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="inline-flex h-9 w-9 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] cursor-pointer shrink-0"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {orderConfirmed ? (
            <div
              className="border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--pb-surface)',
                borderColor: 'var(--pb-border)',
              }}
            >
              <h3 className="font-display text-lg font-normal text-[var(--pb-accent)]">
                Preview Reference {orderConfirmed} Logged
              </h3>
              <p className="text-xs leading-relaxed text-[var(--pb-text-secondary)]">
                No payment card has been charged. This preview reference is recorded locally in
                your browser session only.
              </p>
              <button
                type="button"
                onClick={() => setOrderConfirmed(null)}
                className="border px-5 py-2.5 text-xs font-medium text-[var(--pb-accent)] bg-white hover:bg-[var(--pb-surface)] cursor-pointer"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                Continue Browsing
              </button>
            </div>
          ) : resolvedLines.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-base text-[var(--pb-accent)]">
                Your cart is currently empty
              </p>
            </div>
          ) : (
            <>
              <div
                className="border p-3.5 text-xs space-y-2"
                style={{
                  backgroundColor: 'var(--pb-surface)',
                  borderColor: 'var(--pb-border)',
                }}
              >
                <p className="text-[var(--pb-text-secondary)]">
                  {remainingForFreeShipping === 0
                    ? 'Complimentary express courier shipping unlocked.'
                    : `Add ${formatCurrencyPrice(remainingForFreeShipping, currency)} more for complimentary courier delivery.`}
                </p>
                <div className="h-1 w-full overflow-hidden bg-[var(--pb-border)]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (subtotalHkd / freeShippingThresholdHkd) * 100)}%`,
                      backgroundColor: 'var(--pb-accent)',
                    }}
                  />
                </div>
              </div>

              <ul className="space-y-4">
                {resolvedLines.map(({ line, product, variant }) => {
                  const thumbUrl =
                    product.images[variant.preferredFrameIndex]?.url ?? product.images[0]?.url;
                  const isFullBleedThumb = Boolean(thumbUrl && FULL_BLEED_STUDIO_URLS.has(thumbUrl));
                  return (
                    <li
                      key={`${product.id}:${variant.id}`}
                      className="flex gap-4 border-b pb-4"
                      style={{ borderColor: 'var(--pb-border)' }}
                    >
                      <div
                        className={`h-20 w-20 shrink-0 flex items-center justify-center overflow-hidden ${
                          isFullBleedThumb ? '' : 'p-1.5'
                        }`}
                        style={{ backgroundColor: 'var(--pb-surface)' }}
                      >
                        <img
                          src={thumbUrl}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full ${
                            isFullBleedThumb
                              ? 'object-cover object-center'
                              : 'object-contain mix-blend-multiply'
                          }`}
                        />
                      </div>
                    <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-medium text-[var(--pb-accent)] truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-[var(--pb-text-muted)]">
                            {variant.colorName}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs font-medium text-[var(--pb-accent)] shrink-0">
                          {formatCurrencyPrice(
                            (variant.priceHkd || product.priceHkd) * line.quantity,
                            currency
                          )}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div
                          className="inline-flex items-center border"
                          style={{ borderColor: 'var(--pb-border)' }}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, variant.id, -1)}
                            aria-label={`Decrease quantity for ${product.name}`}
                            className="h-8 w-8 inline-flex items-center justify-center text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="px-2.5 font-mono-tabular text-xs text-[var(--pb-accent)]">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, variant.id, 1)}
                            aria-label={`Increase quantity for ${product.name}`}
                            className="h-8 w-8 inline-flex items-center justify-center text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id, variant.id)}
                          aria-label={`Remove ${product.name}`}
                          className="py-2 px-1 text-xs text-[var(--pb-text-muted)] hover:text-[#B91C1C] underline underline-offset-4 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        {resolvedLines.length > 0 && !orderConfirmed && (
          <form
            onSubmit={handleCheckout}
            className="border-t p-6 space-y-3"
            style={{
              borderColor: 'var(--pb-border)',
              backgroundColor: 'var(--pb-surface)',
            }}
            noValidate
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--pb-text-secondary)]">Subtotal</span>
              <span className="font-mono-tabular text-base font-semibold text-[var(--pb-accent)]">
                {formatCurrencyPrice(subtotalHkd, currency)}
              </span>
            </div>

            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email for preview order summary"
              aria-label="Email for preview order summary"
              maxLength={160}
              autoComplete="email"
              className="w-full border bg-white px-3.5 py-2.5 text-xs text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] focus:outline-none focus:border-[var(--pb-accent)]"
              style={{ borderColor: 'var(--pb-border)' }}
            />

            <label className="flex items-start gap-2 text-[11px] text-[var(--pb-text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#111111] cursor-pointer"
              />
              <span>
                I acknowledge no payment is charged in this preview and accept the{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="underline text-[var(--pb-accent)] cursor-pointer"
                >
                  Terms
                </button>{' '}
                &amp;{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="underline text-[var(--pb-accent)] cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>

            {checkoutError && (
              <p role="alert" className="text-xs text-[#B91C1C]">
                {checkoutError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 text-xs uppercase tracking-[0.08em] font-medium cursor-pointer transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'var(--pb-accent)',
                color: 'var(--pb-accent-ink)',
              }}
            >
              Confirm Preview Order
            </button>

            <div className="pt-1 space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                Accepted at Checkout
              </p>
              <PaymentMethodsBar compact />
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
