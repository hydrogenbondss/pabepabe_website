/**
 * Vercel function. Vite serves the same path in dev and preview.
 */
import { handleShopChatRequest } from '../server/shop-chat.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'method' });
    return;
  }
  const result = await handleShopChatRequest(req.body ?? {});
  res.status(result.status).json(result.body);
}
