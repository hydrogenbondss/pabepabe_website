import {
  getFashnKey,
  verifyJobToken,
  json,
  rateLimitStatus,
  requestUrl,
  verifyShopifyProxy,
  type ShopifyProxyRequest,
  type ShopifyProxyResponse,
} from "../_lib/photo-try-on";

export default async function handler(
  req: ShopifyProxyRequest,
  res: ShopifyProxyResponse
): Promise<void> {
  if (req.method !== "GET") return json(res, 405, { error: "Method not allowed." });

  const proxy = verifyShopifyProxy(req);
  if (!proxy) return json(res, 401, { error: "This request could not be verified by Shopify." });

  const apiKey = getFashnKey();
  if (!apiKey) return json(res, 503, { error: "Photo try-on is not available yet." });

  if (!(await rateLimitStatus(req, proxy.shop))) {
    return json(res, 429, { error: "Please slow down and try again." });
  }

  const params = requestUrl(req).searchParams;
  const id = params.get("id") || "";
  const jobToken = params.get("token") || "";
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(id) ||
      !verifyJobToken(req, proxy.shop, id, jobToken)) {
    return json(res, 404, { error: "This generated image is unavailable for this session." });
  }

  try {
    const response = await fetch(`https://api.fashn.ai/v1/status/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    const data = await response.json().catch(() => ({})) as {
      status?: string;
      output?: unknown;
    };

    if (!response.ok) return json(res, 502, { error: "Could not retrieve the generated photo." });
    if (data.status === "failed") {
      return json(res, 200, { status: "failed", error: "The image could not be generated. Please try another photo." });
    }
    if (data.status !== "completed") {
      return json(res, 200, { status: data.status || "processing" });
    }

    const image = Array.isArray(data.output) ? data.output[0] : null;
    if (typeof image !== "string" ||
        !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(image) ||
        image.length > 4_300_000) {
      return json(res, 502, { error: "The generated image was not returned in the expected format." });
    }

    return json(res, 200, { status: "completed", image });
  } catch {
    return json(res, 502, { error: "The image service could not be reached. Please try again." });
  }
}
