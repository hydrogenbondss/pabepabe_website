import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { BUSINESS_DETAILS } from '../data/catalog';
import { LegalDocId } from '../types/store';

interface LegalModalProps {
  activeDoc: LegalDocId | null;
  onSelectDoc: (doc: LegalDocId) => void;
  onClose: () => void;
  onEraseLocalData: () => void;
}

const TABS: { id: LegalDocId; label: string }[] = [
  { id: 'refunds', label: 'Refund Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'cookies', label: 'Cookies Notice' },
];

export function LegalModal({
  activeDoc,
  onSelectDoc,
  onClose,
  onEraseLocalData,
}: LegalModalProps) {
  useEffect(() => {
    if (!activeDoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDoc, onClose]);

  if (!activeDoc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] max-h-[88vh] flex flex-col border bg-white shadow-2xl"
        style={{
          borderColor: 'var(--pb-border)',
          borderRadius: 'var(--pb-radius)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-5"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <div className="space-y-1">
            <p className="font-mono-tabular text-[11px] text-[var(--pb-text-muted)]">
              {BUSINESS_DETAILS.legalEntity} · {BUSINESS_DETAILS.jurisdiction}
            </p>
            <h2
              id="legal-modal-title"
              className="font-display text-xl font-normal text-[var(--pb-accent)]"
            >
              {TABS.find((t) => t.id === activeDoc)?.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal information"
            className="inline-flex h-10 w-10 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] cursor-pointer shrink-0"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Legal documents"
          className="flex flex-wrap gap-1 border-b px-6 py-2.5"
          style={{
            backgroundColor: 'var(--pb-surface)',
            borderColor: 'var(--pb-border)',
          }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeDoc === tab.id}
              onClick={() => onSelectDoc(tab.id)}
              className={`px-3.5 py-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                activeDoc === tab.id
                  ? 'bg-[var(--pb-accent)] text-white font-medium'
                  : 'text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Legal Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 text-sm leading-relaxed text-[var(--pb-text-secondary)]">
          {activeDoc === 'refunds' && (
            <>
              <p className="text-xs font-mono-tabular text-[var(--pb-text-muted)]">
                Return Address: 62B, Staunton Street, Central, Hong Kong · Support:{' '}
                {BUSINESS_DETAILS.email}
              </p>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  No-Freely-Return Policy &amp; Eligibility
                </h3>
                <p>
                  PabePabe® operates a No-freely-return policy, which means items cannot be returned
                  unless they arrive significantly damaged or defective prior to usage.
                </p>
                <p>
                  To be eligible for an approved return, the piece must be in the exact condition in
                  which you received it, unworn and unused, with original tags attached and inside
                  its original packaging, accompanied by your receipt or proof of purchase.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  Initiating a Return
                </h3>
                <p>
                  To request a return, please contact us at{' '}
                  <a href={`mailto:${BUSINESS_DETAILS.email}`} className="underline text-[var(--pb-accent)]">
                    {BUSINESS_DETAILS.email}
                  </a>
                  . Items sent back without prior return authorization will not be accepted.
                </p>
                <p>
                  Once your return request is accepted, you will receive instructions on how and
                  where to ship your parcel to our Hong Kong return address: 62B, Staunton Street,
                  Central, Hong Kong.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  Damages, Issues &amp; Non-Returnable Exceptions
                </h3>
                <p>
                  Please inspect your order upon reception and contact us immediately if an item is
                  defective, significantly damaged, or if you received the wrong piece so we can
                  evaluate and resolve the issue.
                </p>
                <p>
                  Certain items cannot be returned, including custom or special-order pieces and
                  personalized goods. Returns are also not accepted on sale items or gift cards.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  Exchanges &amp; Refunds
                </h3>
                <p>
                  The fastest way to secure an exchange is to return an approved piece and place a
                  separate purchase for the new item.
                </p>
                <p>
                  We will notify you once we receive and inspect your return and confirm refund
                  approval. Approved refunds are processed automatically to your original payment
                  method within 10 business days. If more than 15 business days have passed since
                  approval, please contact us at {BUSINESS_DETAILS.email}.
                </p>
              </section>
            </>
          )}

          {activeDoc === 'terms' && (
            <>
              <p className="text-xs font-mono-tabular text-[var(--pb-text-muted)]">
                Entity: {BUSINESS_DETAILS.legalEntity} · {BUSINESS_DETAILS.address}
              </p>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  1. Stock Availability &amp; Delivery Timeframes
                </h3>
                <p>
                  Due to stock instability across small-batch production runs, delivery times may be
                  longer than standard estimates. For shipping or order queries, reach out to{' '}
                  {BUSINESS_DETAILS.email} or via our official Instagram and Facebook channels (
                  {BUSINESS_DETAILS.instagramHandle}).
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  2. Import Taxes, Duties &amp; Shipping Addresses
                </h3>
                <p>
                  Taxes and duties are not included in item prices and may be charged by your
                  destination country&apos;s customs authority during import clearance. All shipping
                  addresses and recipient contact information must be entered in English for
                  international dispatch.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  3. Storefront Preview, Pricing &amp; Leather Variations
                </h3>
                <p>
                  Multi-currency amounts reflect indicative conversions from Hong Kong Dollar (HKD)
                  retail pricing. Submitting an inquiry or cart reference in this storefront creates
                  a local preview record only and does not charge any payment card. Natural ox
                  leather grain and brushed hardware finishes vary subtly by production batch.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  4. AI-Generated Photo Try-On
                </h3>
                <p>
                  Photo try-on images are generated previews for visual reference only. Generated
                  images may alter or approximate the bag's shape, colour, material, hardware,
                  strap position, scale or appearance. They are not product photography, a
                  measurement, a fit guarantee, or a representation that every detail will appear
                  exactly as shown. Refer to the original product images, published dimensions
                  and product description when making a purchase.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  5. Intellectual Property &amp; Governing Law
                </h3>
                <p>
                  All silhouette designs, ambigram marks, photography, and editorial copy remain the
                  property of {BUSINESS_DETAILS.legalEntity}. These terms are governed by the laws
                  of {BUSINESS_DETAILS.jurisdiction}, without prejudice to mandatory consumer rules
                  in your jurisdiction.
                </p>
              </section>
            </>
          )}

          {activeDoc === 'privacy' && (
            <>
              <p className="text-xs font-mono-tabular text-[var(--pb-text-muted)]">
                Effective Date: December 2026 · Contact: {BUSINESS_DETAILS.email}
              </p>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  1. Information You Choose to Provide
                </h3>
                <p>
                  This preview storefront stores product selections and display preferences in
                  your browser. Email addresses entered for restock alerts or studio inquiries are
                  handled according to the consent shown beside each form. The photo try-on feature
                  does not create a customer account or save your photo to a PabePabe profile.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  2. Photo Try-On &amp; Temporary Image Processing
                </h3>
                <p>
                  Photo try-on is optional. Your camera is opened only after you choose “Take a
                  photo”; you may instead upload an existing image. Nothing is sent until you
                  select Generate photo and actively confirm the consent checkbox. The selected
                  image is compressed in your browser and transmitted for processing through
                  PabePabe's photo-generation endpoint to FASHN AI. PabePabe does not save the
                  uploaded photo to an account, database, or browser storage. The image remains in
                  the open page only so you can review the result; closing the try-on panel clears
                  that page state.
                </p>
                <p>
                  FASHN states that base64 input images are used for processing and the temporary
                  processing copy is deleted when processing finishes, with a one-day automatic
                  cleanup backstop. FASHN request records retain operational metadata (including
                  the model, parameters, request status and base64 placeholders) and are not
                  automatically deleted. When the privacy-preserving base64 output option is used,
                  generated images are available through the status endpoint for up to 60 minutes.
                  FASHN states that customer content is not used to train models unless the
                  customer separately opts in. See FASHN's own privacy terms for further detail.
                </p>
                <p>
                  Do not upload a photo of another person unless you have their permission. Use a
                  photo you have the right to share and avoid including bystanders or sensitive
                  documents in the background.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  3. Analytics &amp; Third-Party Services
                </h3>
                <p>
                  No third-party advertising pixels, behavioral tracking scripts, or social
                  retargeting SDKs are embedded. Font files load from Google Fonts without
                  first-party user identifiers.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  4. Your Control &amp; Erasure Rights
                </h3>
                <p>
                  Waitlist alerts, shopping cart selections, and display settings remain in your
                  browser&apos;s local storage until you clear them below or clear site data. Under
                  applicable privacy frameworks (including Hong Kong PDPO and GDPR), you may erase
                  all stored browser data immediately using the button below.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onEraseLocalData}
                    className="inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    style={{ borderColor: 'rgba(185, 28, 28, 0.35)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Erase My Stored Local Data
                  </button>
                </div>
              </section>
            </>
          )}

          {activeDoc === 'cookies' && (
            <>
              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  Strict Necessary Storage Only
                </h3>
                <p>
                  This site sets zero advertising cookies, zero cross-site tracking identifiers,
                  and zero analytics cookies. Because no non-essential tracking cookies are used, a
                  marketing consent banner is not required.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-base font-medium text-[var(--pb-accent)]">
                  Local Browser Keys Used
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs font-mono-tabular text-[var(--pb-text-primary)]">
                  <li>pabepabe-bag-v2: Preserves items added to your shopping cart</li>
                  <li>pabepabe-saved-v1: Preserves items bookmarked in your saved drawer</li>
                  <li>pabepabe-waitlist-v2: Records restock requests you explicitly consented to</li>
                  <li>pabepabe-gallery-tokens-v5: Saves display preferences</li>
                  <li>pabepabe-hero-handles-v3: Saves studio showroom hero stand selections</li>
                </ul>
              </section>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onEraseLocalData}
                  className="inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--pb-border)' }}
                >
                  Clear Local Browser Storage
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
