const MAX_MODEL_IMAGE_LENGTH = 3_800_000;
const DEFAULT_ALLOWED_ORIGINS = [
  "https://pabepabeofficial.com",
  "https://www.pabepabeofficial.com",
];

function allowedOrigins(): Set<string> {
  const configured = (process.env.PHOTO_TRYON_ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return new Set([...DEFAULT_ALLOWED_ORIGINS, ...configured]);
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    if (origin === new URL(request.url).origin) return true;
  } catch {
    return false;
  }
  return allowedOrigins().has(origin);
}

function jsonResponse(request: Request, body: unknown, status = 200): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  });
  const origin = request.headers.get("origin");
  if (origin && isAllowedOrigin(request)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "600");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function optionsResponse(request: Request): Response {
  if (!isAllowedOrigin(request)) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": request.headers.get("origin") || new URL(request.url).origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  }});
}

function productImageIsAllowed(value: string, request: Request): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const requestHost = new URL(request.url).hostname;
    return url.hostname === requestHost ||
      url.hostname === "cdn.shopify.com" ||
      url.hostname === "pabepabeofficial.com" ||
      url.hostname === "www.pabepabeofficial.com";
  } catch {
    return false;
  }
}

export function OPTIONS(request: Request): Response {
  return optionsResponse(request);
}

export async function GET(request: Request): Promise<Response> {
  if (!isAllowedOrigin(request)) return jsonResponse(request, { error: "Origin not allowed." }, 403);
  if (process.env.PHOTO_TRYON_ENABLED !== "true" || !process.env.FASHN_API_KEY) {
    return jsonResponse(request, { error: "Photo generation is not enabled." }, 503);
  }

  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(id)) {
    return jsonResponse(request, { error: "Invalid generation request." }, 400);
  }

  try {
    const response = await fetch(`https://api.fashn.ai/v1/status/${encodeURIComponent(id)}`, {
      headers: { "Authorization": `Bearer ${process.env.FASHN_API_KEY}` },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return jsonResponse(request, { error: "Could not retrieve the generated photo." }, 502);
    }

    if (data.status === "failed") {
      return jsonResponse(request, { status: "failed", error: "The image could not be generated. Please try another photo." });
    }
    if (data.status !== "completed") {
      return jsonResponse(request, { status: data.status || "processing" });
    }

    const image = Array.isArray(data.output) ? data.output[0] : null;
    if (typeof image !== "string" || !image.startsWith("data:image/")) {
      return jsonResponse(request, { error: "The generated image was not returned in the expected private format." }, 502);
    }
    return jsonResponse(request, { status: "completed", image });
  } catch {
    return jsonResponse(request, { error: "The image service could not be reached. Please try again." }, 502);
  }
}
