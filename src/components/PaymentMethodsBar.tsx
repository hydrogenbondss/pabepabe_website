export interface AcceptedPaymentMethod {
  id: string;
  label: string;
  shortMark: string;
}

export const ACCEPTED_PAYMENT_METHODS: AcceptedPaymentMethod[] = [
  { id: 'visa', label: 'Visa', shortMark: 'VISA' },
  { id: 'mastercard', label: 'Mastercard', shortMark: 'MC' },
  { id: 'amex', label: 'American Express', shortMark: 'AMEX' },
  { id: 'apple-pay', label: 'Apple Pay', shortMark: 'Apple Pay' },
  { id: 'google-pay', label: 'Google Pay', shortMark: 'G Pay' },
  { id: 'shop-pay', label: 'Shop Pay', shortMark: 'Shop Pay' },
  { id: 'unionpay', label: 'UnionPay', shortMark: 'UnionPay' },
  { id: 'alipay', label: 'Alipay', shortMark: 'Alipay' },
  { id: 'wechat-pay', label: 'WeChat Pay', shortMark: 'WeChat Pay' },
];

function PaymentMarkSvg({ id }: { id: string }) {
  switch (id) {
    case 'visa':
      return (
        <svg viewBox="0 0 38 14" className="h-3 w-auto" aria-hidden="true">
          <text
            x="19"
            y="11"
            textAnchor="middle"
            fill="#1434CB"
            fontSize="11"
            fontWeight="800"
            fontStyle="italic"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            VISA
          </text>
        </svg>
      );
    case 'mastercard':
      return (
        <svg viewBox="0 0 28 16" className="h-3.5 w-auto" aria-hidden="true">
          <circle cx="10.5" cy="8" r="5.5" fill="#EB001B" />
          <circle cx="17.5" cy="8" r="5.5" fill="#F79E1B" fillOpacity="0.9" />
        </svg>
      );
    case 'amex':
      return (
        <svg viewBox="0 0 38 14" className="h-3 w-auto" aria-hidden="true">
          <rect x="0.5" y="0.5" width="37" height="13" rx="1.5" fill="#006FCF" />
          <text
            x="19"
            y="10"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            AMEX
          </text>
        </svg>
      );
    case 'apple-pay':
      return (
        <svg viewBox="0 0 46 14" className="h-3 w-auto" aria-hidden="true">
          <path
            d="M8.7 4.2c.4-.5.7-1.1.6-1.8-.6 0-1.3.4-1.7.9-.4.4-.7 1.1-.6 1.7.7.1 1.3-.3 1.7-.8Zm.6 1c-.9-.1-1.7.5-2.1.5-.5 0-1.1-.5-1.9-.5-1 0-1.9.6-2.4 1.4-1 1.8-.3 4.4.7 5.8.5.7 1.1 1.5 1.8 1.4.7 0 1-.5 1.9-.5.9 0 1.1.5 1.9.5.8 0 1.3-.7 1.8-1.4.6-.8.8-1.6.8-1.6-.1 0-1.5-.6-1.5-2.3 0-1.4 1.2-2.1 1.2-2.1-.6-1-1.7-1.1-2.2-1.2Z"
            fill="#111111"
          />
          <text
            x="15.5"
            y="10.5"
            fill="#111111"
            fontSize="9.5"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            Pay
          </text>
        </svg>
      );
    case 'google-pay':
      return (
        <svg viewBox="0 0 44 14" className="h-3 w-auto" aria-hidden="true">
          <circle cx="6.5" cy="7" r="4" fill="#4285F4" fillOpacity="0.16" />
          <text
            x="6.5"
            y="10.2"
            textAnchor="middle"
            fill="#111111"
            fontSize="9"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            G
          </text>
          <text
            x="14"
            y="10.2"
            fill="#33415C"
            fontSize="9"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            Pay
          </text>
        </svg>
      );
    case 'shop-pay':
      return (
        <svg viewBox="0 0 46 14" className="h-3 w-auto" aria-hidden="true">
          <rect x="0.5" y="0.5" width="45" height="13" rx="2" fill="#5A31F4" />
          <text
            x="23"
            y="10"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            Shop Pay
          </text>
        </svg>
      );
    case 'unionpay':
      return (
        <svg viewBox="0 0 46 14" className="h-3 w-auto" aria-hidden="true">
          <rect x="1" y="1" width="12" height="12" rx="1" fill="#E21836" />
          <rect x="12" y="1" width="12" height="12" rx="1" fill="#00447C" />
          <rect x="23" y="1" width="12" height="12" rx="1" fill="#007B84" />
          <text
            x="18"
            y="9.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="6.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            UnionPay
          </text>
        </svg>
      );
    case 'alipay':
      return (
        <svg viewBox="0 0 40 14" className="h-3 w-auto" aria-hidden="true">
          <rect x="0.5" y="0.5" width="39" height="13" rx="1.5" fill="#1677FF" />
          <text
            x="20"
            y="10"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            Alipay
          </text>
        </svg>
      );
    case 'wechat-pay':
      return (
        <svg viewBox="0 0 66 14" className="h-3 w-auto" aria-hidden="true">
          <circle cx="6.5" cy="7" r="4.5" fill="#07C160" />
          <text
            x="14"
            y="10"
            fill="#111111"
            fontSize="8"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            WeChat Pay
          </text>
        </svg>
      );
    default:
      return null;
  }
}

export function PaymentMethodsBar({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? 'flex flex-wrap items-center gap-1.5'
          : 'flex flex-wrap items-center gap-2'
      }
      aria-label="Accepted payment methods"
    >
      {ACCEPTED_PAYMENT_METHODS.map((pm) => (
        <span
          key={pm.id}
          title={pm.label}
          aria-label={pm.label}
          className={`inline-flex items-center justify-center border bg-white ${
            compact ? 'h-6 px-1.5' : 'h-7 px-2'
          }`}
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <PaymentMarkSvg id={pm.id} />
        </span>
      ))}
    </div>
  );
}
