type ApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
};
type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
  end(): void;
};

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
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "600");
  }
  res.status(status).json(body);
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin(req)) return respond(req, res, 403, { error: "Origin not allowed." });
    const origin = header(req, "origin");
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Max-Age", "600");
      res.setHeader("Vary", "Origin");
    }
    res.status(204).end();
    return;
  }
  if (req.method !== "GET") return respond(req, res, 405, { error: "Method not allowed." });
  if (!isAllowedOrigin(req)) return respond(req, res, 403, { error: "Origin not allowed." });
  if (process.env.PHOTO_TRYON_ENABLED !== "true" || !process.env.FASHN_API_KEY) {
    return respond(req, res, 503, { error: "Photo generation is not enabled." });
  }

  const rawId = req.query?.id;
  const id = Array.isArray(rawId) ? rawId[0] || "" : rawId || "";
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(id)) {
    return respond(req, res, 400, { error: "Invalid generation request." });
  }

  try {
    const response = await fetch(`https://api.fashn.ai/v1/status/${encodeURIComponent(id)}`, {
      headers: { "Authorization": `Bearer ${process.env.FASHN_API_KEY}` },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return respond(req, res, 502, { error: "Could not retrieve the generated photo." });
    if (data.status === "failed") {
      return respond(req, res, 200, { status: "failed", error: "The image could not be generated. Please try another photo." });
    }
    if (data.status !== "completed") {
      return respond(req, res, 200, { status: data.status || "processing" });
    }
    const image = Array.isArray(data.output) ? data.output[0] : null;
    if (typeof image !== "string" || !image.startsWith("data:image/")) {
      return respond(req, res, 502, { error: "The generated image was not returned in the expected private format." });
    }
    return respond(req, res, 200, { status: "completed", image });
  } catch {
    return respond(req, res, 502, { error: "The image service could not be reached. Please try again." });
  }
}
