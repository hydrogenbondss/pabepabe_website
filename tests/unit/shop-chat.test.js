import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildMessages, cleanReply, handleShopChatRequest } from '../../server/shop-chat.js';

describe('shop chat', () => {
  const previous = process.env.OPENAI_API_KEY;

  afterEach(() => {
    if (previous === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previous;
    vi.unstubAllGlobals();
  });

  it('refuses when no model key is configured and does not call out', async () => {
    delete process.env.OPENAI_API_KEY;
    const fetchImpl = vi.fn();
    const result = await handleShopChatRequest(
      { message: 'Can I bring a kazoo to the gallery?' },
      { fetchImpl },
    );
    expect(result.status).toBe(503);
    expect(result.body).toEqual({ error: 'unavailable' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('grounds the request in the shop facts and the open product', () => {
    const messages = buildMessages({
      message: 'When does this ship?',
      history: [],
      page: {
        name: 'Lap Harp Bag Mini',
        price: 'HK$2,860',
        colours: [{ name: 'Natural', available: true, preorder: false, shipWindow: null }],
        availability: 'Available',
        leadTime: 'Made to order · ships in 2–3 weeks',
        selected: null,
      },
    });
    const system = messages[0].content;
    expect(system).toContain('dispatched from China');
    expect(system).toContain('Tuesday–Sunday 14:00–19:00');
    expect(system).toContain('G/F 62B Staunton Street, Central, Hong Kong');
    expect(system).toContain('mailing list');
    expect(system).toContain('say you do not know');
    expect(system).toContain('Lap Harp Bag Mini');
    expect(system).toContain('Made to order · ships in 2–3 weeks');
    expect(system).toContain('Natural');
    expect(messages.at(-1)).toEqual({ role: 'user', content: 'When does this ship?' });
  });

  it('calls the model without returning the key', async () => {
    process.env.OPENAI_API_KEY = 'test-key-not-real';
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'Orders are dispatched from China.' } }] }),
    }));
    const result = await handleShopChatRequest(
      { message: 'Where do you ship from?' },
      { fetchImpl },
    );
    expect(result).toEqual({
      status: 200,
      body: { reply: 'Orders are dispatched from China.' },
    });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer test-key-not-real');
    expect(JSON.stringify(result)).not.toContain('test-key-not-real');
    const sent = JSON.parse(init.body);
    expect(sent.tools).toBeUndefined();
    expect(sent.messages[0].content).toContain('Do not browse');
  });

  it('drops words the shop does not use', () => {
    expect(cleanReply('This luxury bag is in stock.')).toBe('This bag is in stock.');
  });
});
