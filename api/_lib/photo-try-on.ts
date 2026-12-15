import { createHmac, timingSafeEqual } from "node:crypto";

export interface ShopifyProxyRequest {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}
export interface ShopifyProxyResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ShopifyProxyResponse;
  json(body: unknown): void;
  end(): void;
}
export interface ShopifyProxyContext {
  shop: string;
  pathPrefix: string;
  params: URLSearchParams;
}

function header(req: ShopifyProxyRequest, name: string): string {
  const value = req.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] || "" : value || "";
}

export function requestUrl(req: ShopifyProxyRequest): URL {
  const host = header(req, "host") || "localhost";
  return new URL(req.url || "/", `https://${host}`);
}

export function json(
  res: ShopifyProxyResponse,
  status: number,
  body: unknown
): void {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("Pragma", "no-cache");
  res.status(status).json(body);
}

export function verifyShopifyProxy(
  req: ShopifyProxyRequest
): ShopifyProxyContext | null {
  const secret = process.env.SHOPIFY_API_SECRET;
  const expectedShop = (process.env.SHOPIFY_STORE_DOMAIN || "").toLowerCase();
  if (!secret || !expectedShop) return null;

  const params = requestUrl(req).searchParams;
  const signature = params.get("signature") || "";
  const shop = (params.get("shop") || "").toLowerCase();
  const pathPrefix = params.get("path_prefix") || "";
  const timestamp = Number(params.get("timestamp"));

  if (!/^[a-f0-9]{64}$/i.test(signature)) return null;
  if (shop !== expectedShop || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop)) return null;
  if (!/^\/apps\/[a-z0-9_-]{1,80}$/.test(pathPrefix)) return null;
  const configuredPath = process.env.SHOPIFY_APP_PROXY_PATH || "/apps/pabepabe-photo-tryon";
  if (pathPrefix !== configuredPath) return null;
  if (!Number.isFinite(timestamp)) return null;
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > 300) return null;

  const grouped = new Map<string, string[]>();
  for (const [key, value] of params.entries()) {
    if (key === "signature") continue;
    const values = grouped.get(key) || [];
    values.push(value);
    grouped.set(key, values);
  }
  const message = [...grouped.entries()]
    .map(([key, values]) => `${key}=${values.join(",")}`)
    .sort()
    .join("");

  const expected = createHmac("sha256", secret).update(message).digest();
  const provided = Buffer.from(signature, "hex");
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null;

  return { shop, pathPrefix, params };
}

function upstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

function clientAddress(req: ShopifyProxyRequest): string {
  const forwarded = header(req, "x-forwarded-for").split(",")[0]?.trim();
  return forwarded || "unknown";
}

function clientIpHash(req: ShopifyProxyRequest): string {
  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret) return "";
  return createHmac("sha256", secret)
    .update(clientAddress(req))
    .digest("hex")
    .slice(0, 24);
}

export function createJobToken(
  req: ShopifyProxyRequest,
  shop: string,
  id: string
): string | null {
  const secret = process.env.SHOPIFY_API_SECRET;
  const ipHash = clientIpHash(req);
  if (!secret || !ipHash) return null;
  const payload = Buffer.from(JSON.stringify({
    id,
    shop,
    ipHash,
    expiresAt: Math.floor(Date.now() / 1000) + 3600,
  })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyJobToken(
  req: ShopifyProxyRequest,
  shop: string,
  id: string,
  token: string
): boolean {
  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret || !/^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$/.test(token)) return false;
  const [payload, signature] = token.split(".");
  const expected = createHmac("sha256", secret).update(payload).digest();
  let provided: Buffer;
  let data: { id?: unknown; shop?: unknown; ipHash?: unknown; expiresAt?: unknown };
  try {
    provided = Buffer.from(signature, "base64url");
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return false;
  }
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return false;
  if (data.id !== id || data.shop !== shop || data.ipHash !== clientIpHash(req)) return false;
  if (typeof data.expiresAt !== "number" ||
      data.expiresAt < Math.floor(Date.now() / 1000) ||
      data.expiresAt > Math.floor(Date.now() / 1000) + 3605) return false;
  return true;
}

async function redisPipeline(commands: unknown[][]): Promise<unknown[] | null> {
  const config = upstashConfig();
  if (!config) return null;
  try {
    const response = await fetch(`${config.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const result = await response.json() as Array<{ result?: unknown; error?: string }>;
    if (!Array.isArray(result) || result.some((item) => item?.error)) return null;
    return result.map((item) => item.result);
  } catch {
    return null;
  }
}

export async function reserveTryOn(
  req: ShopifyProxyRequest,
  shop: string,
  nonce: string
): Promise<"ok" | "replay" | "limited" | "unavailable"> {
  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret || !upstashConfig()) return "unavailable";
  if (!/^[a-f0-9-]{36}$/i.test(nonce)) return "replay";

  const ip = clientAddress(req);
  const ipHash = createHmac("sha256", secret).update(ip).digest("hex").slice(0, 24);
  const now = Math.floor(Date.now() / 1000);
  const window = Math.floor(now / 900);
  const day = new Date().toISOString().slice(0, 10);
  const nonceKey = `pbtryon:nonce:${shop}:${nonce}`;
  const windowKey = `pbtryon:ip15:${shop}:${ipHash}:${window}`;
  const dayKey = `pbtryon:ipday:${shop}:${ipHash}:${day}`;

  const result = await redisPipeline([
    ["SET", nonceKey, "1", "EX", "600", "NX"],
    ["INCR", windowKey],
    ["EXPIRE", windowKey, "900"],
    ["INCR", dayKey],
    ["EXPIRE", dayKey, "86400"],
  ]);
  if (!result || result.length !== 5) return "unavailable";
  if (result[0] !== "OK") return "replay";

  const windowCount = Number(result[1]);
  const dayCount = Number(result[3]);
  if (!Number.isFinite(windowCount) || !Number.isFinite(dayCount)) return "unavailable";
  if (windowCount > 3 || dayCount > 10) return "limited";
  return "ok";
}

export async function rateLimitStatus(
  req: ShopifyProxyRequest,
  shop: string
): Promise<boolean> {
  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret || !upstashConfig()) return false;
  const ipHash = createHmac("sha256", secret)
    .update(clientAddress(req))
    .digest("hex")
    .slice(0, 24);
  const minute = Math.floor(Date.now() / 60_000);
  const key = `pbtryon:status:${shop}:${ipHash}:${minute}`;
  const result = await redisPipeline([["INCR", key], ["EXPIRE", key, "60"]]);
  if (!result || result.length !== 2) return false;
  const count = Number(result[0]);
  return Number.isFinite(count) && count <= 90;
}

export function parseJsonBody(req: ShopifyProxyRequest): Record<string, unknown> | null {
  if (typeof req.body === "string") {
    try {
      const value: unknown = JSON.parse(req.body);
      return value && typeof value === "object" && !Array.isArray(value)
        ? value as Record<string, unknown>
        : null;
    } catch {
      return null;
    }
  }
  return req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? req.body as Record<string, unknown>
    : null;
}

export function isShopifyCdnImage(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      (url.hostname === "cdn.shopify.com" || url.hostname.endsWith(".shopifycdn.com"));
  } catch {
    return false;
  }
}

export function getFashnKey(): string | null {
  const key = process.env.FASHN_API_KEY;
  return process.env.PHOTO_TRYON_ENABLED === "true" && key ? key : null;
}
