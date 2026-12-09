import { readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export function apiBase(value) {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash || !['', '/'].includes(url.pathname) ||
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)))) {
    throw new Error('Use the HTTPS API origin, or HTTP loopback for local tests');
  }
  return url.origin;
}

export async function prepare({ base, model, path = 'kvantora-request.json', maxCostMicrorub = 1_000_000 }) {
  if (typeof model !== 'string' || !model.trim()) throw new Error('Set KVANTORA_MODEL_ID to the public API ID from the catalog');
  if (!Number.isSafeInteger(maxCostMicrorub) || maxCostMicrorub <= 0) throw new Error('Set a positive safe integer budget in microrubles');
  const request = { version: 1, apiBase: apiBase(base), idempotencyKey: randomUUID(),
    body: { model, messages: [{ role: 'user', content: 'Назови столицу Франции одним словом.' }], max_tokens: 64, max_cost_microrub: maxCostMicrorub } };
  // Exclusive creation prevents accidentally replacing the identity of an ambiguous request.
  await writeFile(path, JSON.stringify(request, null, 2) + '\n', { encoding: 'utf8', flag: 'wx', mode: 0o600 });
  return request;
}

export async function call({ command, base, apiKey, path = 'kvantora-request.json', fetchImpl = fetch }) {
  if (!apiKey) throw new Error('Set KVANTORA_API_KEY in the server environment');
  let target = `${apiBase(base)}/v1/models`;
  const init = { method: 'GET', headers: { Authorization: `Bearer ${apiKey}` }, redirect: 'error', signal: AbortSignal.timeout(60_000) };
  if (command === 'quote' || command === 'send') {
    const request = JSON.parse(await readFile(path, 'utf8'));
    if (request.version !== 1 || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(request.idempotencyKey) || !request.body?.model || !Array.isArray(request.body.messages)) throw new Error('Invalid saved request');
    if (apiBase(request.apiBase) !== apiBase(base)) throw new Error('API origin differs from the saved request');
    target = `${request.apiBase}/v1/chat/${command === 'quote' ? 'quote' : 'completions'}`;
    init.method = 'POST';
    init.headers['Content-Type'] = 'application/json';
    init.headers['Idempotency-Key'] = request.idempotencyKey;
    init.body = JSON.stringify(request.body);
  } else if (command !== 'catalog') throw new Error('Use catalog, prepare, quote or send');
  // No automatic retries. Re-running send reads exactly the same saved identity and body.
  const response = await fetchImpl(target, init);
  const payload = await response.json();
  if (!response.ok) return { status: response.status, traceId: response.headers.get('x-request-id'), error: typeof payload.error?.code === 'string' ? payload.error.code : 'request_failed' };
  if (command === 'catalog') return { status: response.status, models: payload.data ?? [] };
  if (command === 'quote') return { status: response.status, estimate: payload };
  return { status: response.status, requestId: payload.id ?? null, traceId: response.headers.get('x-request-id'), completed: payload.object === 'chat.completion' && payload.billing?.status === 'settled',
    text: payload.object === 'chat.completion' ? payload.choices?.[0]?.message?.content ?? null : null,
    costMicrorub: payload.usage?.cost_microrub ?? null, billing: payload.billing?.status ?? null };
}

export async function main(args = process.argv.slice(2)) {
  const [command = 'catalog', path = 'kvantora-request.json'] = args;
  const base = process.env.KVANTORA_BASE_URL;
  if (!base) throw new Error('Set KVANTORA_BASE_URL to the API origin, without /v1');
  if (command === 'prepare') {
    await prepare({ base, model: process.env.KVANTORA_MODEL_ID, path,
      maxCostMicrorub: Number(process.env.KVANTORA_MAX_COST_MICRORUB ?? 1_000_000) });
    console.log('Saved request. Run quote to estimate; send explicitly starts a paid request if available.');
    return;
  }
  const result = await call({ command, base, path, apiKey: process.env.KVANTORA_API_KEY });
  console.log(JSON.stringify(result, null, 2));
  if (result.status >= 400) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(() => { console.error('Request was not completed. Keep the saved request and check configuration or the usage history. No automatic retry was made.'); process.exitCode = 1; });
}
