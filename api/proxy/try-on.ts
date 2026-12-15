import {
  createJobToken,
  getFashnKey,
  isShopifyCdnImage,
  json,
  parseJsonBody,
  reserveTryOn,
  verifyShopifyProxy,
  type ShopifyProxyRequest,
  type ShopifyProxyResponse,
} from "../_lib/photo-try-on";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "5mb",
    },
  },
};

export default async function handler(
  req: ShopifyProxyRequest,
  res: ShopifyProxyResponse
): Promise<void> {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });

  const proxy = verifyShopifyProxy(req);
  if (!proxy) return json(res, 401, { error: "This request could not be verified by Shopify." });

  const apiKey = getFashnKey();
  if (!apiKey) return json(res, 503, { error: "Photo try-on is not available yet." });

  const body = parseJsonBody(req);
  if (!body || body.consent !== true) {
    return json(res, 400, { error: "Please confirm consent before generating a photo." });
  }

  const modelImage = typeof body.modelImage === "string" ? body.modelImage : "";
  const productImage = typeof body.productImage === "string" ? body.productImage : "";
  const nonce = typeof body.nonce === "string" ? body.nonce : "";

  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(modelImage) ||
      modelImage.length > 3_800_000) {
    return json(res, 400, { error: "Please use a clear JPG photo under 2.8 MB after compression." });
  }
  if (!isShopifyCdnImage(productImage)) {
    return json(res, 400, { error: "The selected product image is not a valid Shopify product image." });
  }

  const reservation = await reserveTryOn(req, proxy.shop, nonce);
  if (reservation === "unavailable") {
    return json(res, 503, { error: "Photo try-on is temporarily unavailable. Please try again later." });
  }
  if (reservation === "replay") {
    return json(res, 409, { error: "This try-on request has already been submitted. Please start again." });
  }
  if (reservation === "limited") {
    return json(res, 429, { error: "You have reached the photo try-on limit. Please try again later." });
  }

  try {
    const response = await fetch("https://api.fashn.ai/v1/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model_name: "tryon-max",
        inputs: {
          model_image: modelImage,
          product_image: productImage,
          prompt: "Place the exact bag shown in the product image on the person in the model image, using the bag's existing handles or strap as designed. Preserve the bag's silhouette, colour, material, hardware, logo and proportions. Do not redesign the bag or add extra accessories.",
          resolution: "1k",
          generation_mode: "balanced",
          num_images: 1,
          output_format: "jpeg",
          return_base64: true,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });

    const data = await response.json().catch(() => ({})) as { id?: unknown };
    if (!response.ok || typeof data.id !== "string" ||
        !/^[A-Za-z0-9_-]{8,100}$/.test(data.id)) {
      return json(res, 502, { error: "The image provider could not start this preview. Please try again." });
    }

    const jobToken = createJobToken(req, proxy.shop, data.id);
    if (!jobToken) {
      return json(res, 503, { error: "The image request could not be secured. Please try again." });
    }
    return json(res, 200, { id: data.id, jobToken });
  } catch {
    return json(res, 502, { error: "The image service could not be reached. Please try again." });
  }
}
