type ApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
};
type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
  end(): void;
};

const MAX_MODEL_IMAGE_LENGTH = 3_800_000;
const MAX_PRODUCT_IMAGE_LENGTH = 3_800_000;
const DEFAULT_ALLOWED_ORIGINS = new Set([
  "https://pabepabeofficial.com",
  "https://www.pabepabeofficial.com",
]);

function header(req: ApiRequest, name: string): string {
  const value = req.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] || "" : value || "";
}

function isAllowedOrigin(req: ApiRequest): boolean {
  const origin = header(req, "origin");
  if (!origin) return true;
  const host = header(req, "host");
  if (host && origin === `https://${host}`) return true;
  const configured = (process.env.PHOTO_TRYON_ALLOWED_ORIGINS || "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  return DEFAULT_ALLOWED_ORIGINS.has(origin) || configured.includes(origin);
}

function respond(req: ApiRequest, res: ApiResponse, status: number, body: unknown): void {
  const origin = header(req, "origin");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  if (origin && isAllowedOrigin(req)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "600");
  }
  res.status(status).json(body);
}

function productImageIsAllowed(value: string, req: ApiRequest): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = header(req, "host").split(":")[0];
    return url.hostname === host ||
      url.hostname === "cdn.shopify.com" ||
      url.hostname === "pabepabeofficial.com" ||
      url.hostname === "www.pabepabeofficial.com";
  } catch {
    return false;
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin(req)) return respond(req, res, 403, { error: "Origin not allowed." });
    const origin = header(req, "origin");
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Max-Age", "600");
      res.setHeader("Vary", "Origin");
    }
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") return respond(req, res, 405, { error: "Method not allowed." });
  if (!isAllowedOrigin(req)) return respond(req, res, 403, { error: "Origin not allowed." });
  if (process.env.PHOTO_TRYON_ENABLED !== "true") {
    return respond(req, res, 503, { error: "Photo try-on is being prepared and is not enabled yet." });
  }
  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) {
    return respond(req, res, 503, { error: "Photo generation is not connected yet. Please contact the studio." });
  }

  const payload = typeof req.body === "string"
    ? (() => { try { return JSON.parse(req.body); } catch { return null; } })()
    : req.body;
  if (!payload || typeof payload !== "object") {
    return respond(req, res, 400, { error: "Invalid request body." });
  }
  const data = payload as { modelImage?: unknown; productImage?: unknown; consent?: unknown };
  const modelImage = typeof data.modelImage === "string" ? data.modelImage : "";
  const productImage = typeof data.productImage === "string" ? data.productImage : "";
  if (data.consent !== true) {
    return respond(req, res, 400, { error: "Please confirm the photo-processing consent." });
  }
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(modelImage) ||
      modelImage.length > MAX_MODEL_IMAGE_LENGTH) {
    return respond(req, res, 400, { error: "Please use a JPG photo under 2.8 MB after compression." });
  }
  const productImageIsDataUri =
    /^data:image\\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(productImage) &&
    productImage.length <= MAX_PRODUCT_IMAGE_LENGTH;
  if (!productImageIsDataUri && !productImageIsAllowed(productImage, req)) {
    return respond(req, res, 400, { error: "The selected product image is not on an approved store domain or valid image data URI." });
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
    const responseData = await response.json().catch(() => ({}));
    if (!response.ok || typeof responseData.id !== "string") {
      return respond(req, res, 502, { error: "The image provider could not start this try-on. Please try again." });
    }
    return respond(req, res, 200, { id: responseData.id });
  } catch {
    return respond(req, res, 502, { error: "The image service could not be reached. Please try again." });
  }
}
