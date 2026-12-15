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

export async function POST(request: Request): Promise<Response> {
  if (!isAllowedOrigin(request)) return jsonResponse(request, { error: "Origin not allowed." }, 403);
  if (process.env.PHOTO_TRYON_ENABLED !== "true") {
    return jsonResponse(request, { error: "Photo try-on is being prepared and is not enabled yet." }, 503);
  }
  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) {
    return jsonResponse(request, { error: "Photo generation is not connected yet. Please contact the studio." }, 503);
  }

  let payload: { modelImage?: unknown; productImage?: unknown; consent?: unknown };
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(request, { error: "Invalid request body." }, 400);
  }

  const modelImage = typeof payload.modelImage === "string" ? payload.modelImage : "";
  const productImage = typeof payload.productImage === "string" ? payload.productImage : "";
  if (payload.consent !== true) {
    return jsonResponse(request, { error: "Please confirm the photo-processing consent." }, 400);
  }
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(modelImage) ||
      modelImage.length > MAX_MODEL_IMAGE_LENGTH) {
    return jsonResponse(request, { error: "Please use a JPG photo under 2.8 MB after compression." }, 400);
  }
  if (!productImageIsAllowed(productImage, request)) {
    return jsonResponse(request, { error: "The selected product image is not on an approved store domain." }, 400);
  }

  try {
    const response = await fetch("https://api.fashn.ai/v1/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model_name: "tryon-max",
        inputs: {
          product_image: productImage,
          model_image: modelImage,
          resolution: "1k",
          generation_mode: "balanced",
          num_images: 1,
          output_format: "jpeg",
          return_base64: true,
        },
      }),
      signal: AbortSignal.timeout(20000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.id !== "string") {
      return jsonResponse(request, { error: "The image provider could not start this try-on. Please try again." }, 502);
    }
    return jsonResponse(request, { id: data.id });
  } catch {
    return jsonResponse(request, { error: "The image service could not be reached. Please try again." }, 502);
  }
}
