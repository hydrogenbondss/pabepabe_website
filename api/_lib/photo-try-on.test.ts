import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test, { after, before } from "node:test";
import {
  createJobToken,
  isShopifyCdnImage,
  parseJsonBody,
  verifyJobToken,
  verifyShopifyProxy,
  type ShopifyProxyRequest,
} from "./photo-try-on";

const originalSecret = process.env.SHOPIFY_API_SECRET;
const originalShop = process.env.SHOPIFY_STORE_DOMAIN;
const originalPath = process.env.SHOPIFY_APP_PROXY_PATH;
const TEST_SECRET = "unit-test-shopify-app-secret";
const TEST_SHOP = "pabepabe-test.myshopify.com";
const TEST_PATH = "/apps/pabepabe-photo-tryon";

before(() => {
  process.env.SHOPIFY_API_SECRET = TEST_SECRET;
  process.env.SHOPIFY_STORE_DOMAIN = TEST_SHOP;
  process.env.SHOPIFY_APP_PROXY_PATH = TEST_PATH;
});

after(() => {
  if (originalSecret === undefined) delete process.env.SHOPIFY_API_SECRET;
  else process.env.SHOPIFY_API_SECRET = originalSecret;

  if (originalShop === undefined) delete process.env.SHOPIFY_STORE_DOMAIN;
  else process.env.SHOPIFY_STORE_DOMAIN = originalShop;

  if (originalPath === undefined) delete process.env.SHOPIFY_APP_PROXY_PATH;
  else process.env.SHOPIFY_APP_PROXY_PATH = originalPath;
});

function signedRequest(extra: Record<string, string> = {}): ShopifyProxyRequest {
  const params = new URLSearchParams({
    shop: TEST_SHOP,
    path_prefix: TEST_PATH,
    timestamp: String(Math.floor(Date.now() / 1000)),
    logged_in_customer_id: "",
    ...extra,
  });

  const message = [...params.entries()]
    .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
    .map(([key, value]) => `${key}=${value}`)
    .join("");
  const signature = createHmac("sha256", TEST_SECRET).update(message).digest("hex");
  params.set("signature", signature);

  return {
    method: "POST",
    url: `/api/proxy/try-on?${params.toString()}`,
    headers: {
      host: "photo-proxy.example.test",
      "x-forwarded-for": "203.0.113.42",
    },
  };
}

test("Shopify App Proxy HMAC accepts a correctly signed request", () => {
  const request = signedRequest();
  const result = verifyShopifyProxy(request);
  assert.ok(result);
  assert.equal(result.shop, TEST_SHOP);
  assert.equal(result.pathPrefix, TEST_PATH);
});

test("Shopify App Proxy HMAC rejects changed parameters, wrong shop and stale timestamps", () => {
  const changed = signedRequest();
  changed.url = changed.url?.replace("logged_in_customer_id=", "logged_in_customer_id=999");
  assert.equal(verifyShopifyProxy(changed), null);

  const wrongShop = signedRequest({ shop: "another-store.myshopify.com" });
  assert.equal(verifyShopifyProxy(wrongShop), null);

  const stale = signedRequest({ timestamp: String(Math.floor(Date.now() / 1000) - 600) });
  assert.equal(verifyShopifyProxy(stale), null);
});

test("generated-image status tokens are bound to the Shopify store, job ID and originating client", () => {
  const request = signedRequest();
  const jobId = "tryon_job_12345678";
  const token = createJobToken(request, TEST_SHOP, jobId);
  assert.ok(token);
  assert.equal(verifyJobToken(request, TEST_SHOP, jobId, token), true);
  assert.equal(verifyJobToken(request, TEST_SHOP, "tryon_job_87654321", token), false);
  assert.equal(verifyJobToken(request, "another-store.myshopify.com", jobId, token), false);

  const otherClient = {
    ...request,
    headers: { ...request.headers, "x-forwarded-for": "203.0.113.99" },
  };
  assert.equal(verifyJobToken(otherClient, TEST_SHOP, jobId, token), false);
});

test("only HTTPS Shopify CDN images are accepted as bag references", () => {
  assert.equal(isShopifyCdnImage("https://cdn.shopify.com/s/files/1/1234/bag.jpg?v=1"), true);
  assert.equal(isShopifyCdnImage("https://assets.shopifycdn.com/bag.jpg"), true);
  assert.equal(isShopifyCdnImage("http://cdn.shopify.com/bag.jpg"), false);
  assert.equal(isShopifyCdnImage("https://cdn.shopify.com.attacker.test/bag.jpg"), false);
  assert.equal(isShopifyCdnImage("https://example.com/bag.jpg"), false);
});

test("request JSON parsing rejects malformed and non-object payloads", () => {
  assert.deepEqual(parseJsonBody({ headers: {}, body: '{"consent":true}' }), { consent: true });
  assert.equal(parseJsonBody({ headers: {}, body: '{"consent":' }), null);
  assert.equal(parseJsonBody({ headers: {}, body: '[]' }), null);
  assert.equal(parseJsonBody({ headers: {}, body: null }), null);
});
