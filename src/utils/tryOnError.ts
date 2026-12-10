export interface TryOnApiErrorResult {
  status: number;
  message: string;
}

function unwrapNestedErrorString(raw: string): string {
  let current = raw.trim();
  for (let i = 0; i < 3; i++) {
    if (!current.startsWith('{')) break;
    try {
      const parsed = JSON.parse(current) as {
        error?: { message?: unknown; code?: unknown; status?: unknown } | string;
        message?: unknown;
      };
      if (typeof parsed.error === 'string') {
        current = parsed.error.trim();
        continue;
      }
      if (parsed.error && typeof parsed.error === 'object' && typeof parsed.error.message === 'string') {
        current = parsed.error.message.trim();
        continue;
      }
      if (typeof parsed.message === 'string') {
        current = parsed.message.trim();
        continue;
      }
      break;
    } catch {
      break;
    }
  }
  return current;
}

export function parseTryOnApiError(err: unknown): TryOnApiErrorResult {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
      ? err
      : 'Virtual try-on failed unexpectedly.';

  const unwrapped = unwrapNestedErrorString(rawMessage);
  const combined = `${rawMessage} ${unwrapped}`;

  if (/prepayment credits are depleted|billing#prepay|\b402\b/i.test(combined)) {
    return {
      status: 402,
      message:
        'Virtual Try-On is paused because prepayment billing credits on the connected AI Studio project are depleted. Add credits in AI Studio Projects to reactivate live fittings.',
    };
  }

  if (/PERMISSION_DENIED|API_KEY_INVALID|\b401\b|\b403\b/i.test(combined)) {
    return {
      status: 403,
      message:
        'The server Gemini API key is unauthorized or invalid for image generation. Verify the billing-enabled project key in Settings.',
    };
  }

  if (/RESOURCE_EXHAUSTED|\b429\b|quota|rate.?limit/i.test(combined)) {
    return {
      status: 429,
      message:
        'Live try-on request limit reached on the connected API project. Please wait briefly or verify billing quota.',
    };
  }

  const cleanedFallback = unwrapped
    .replace(/Please go to AI Studio at https?:\/\/\S+\s*/gi, '')
    .replace(/Learn more at https?:\/\/\S+\s*/gi, '')
    .trim();

  return {
    status: 500,
    message: cleanedFallback || 'Virtual try-on could not process this look right now. Please try another photo.',
  };
}
