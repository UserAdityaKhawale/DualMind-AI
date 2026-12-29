export async function apiPost(path, body, signal) {
  if (body.apiKey && window.location.protocol !== 'https:' && !['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
    throw Object.assign(new Error('Provider keys require HTTPS when using a remote server. Open a secure site URL before sending this key.'), { code: 'HTTPS_REQUIRED' });
  }
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(payload.error?.message ?? 'The operation failed.'), { code: payload.error?.code ?? 'REQUEST_FAILED', status: payload.status ?? 'error' });
  return payload;
}

export async function apiStream(path, body, onDelta, signal) {
  if (body.apiKey && window.location.protocol !== 'https:' && !['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
    throw Object.assign(new Error('Provider keys require HTTPS when using a remote server. Open a secure site URL before sending this key.'), { code: 'HTTPS_REQUIRED' });
  }
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' }, body: JSON.stringify(body), signal });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw Object.assign(new Error(payload.error?.message ?? 'The operation failed.'), { code: payload.error?.code ?? 'REQUEST_FAILED', status: payload.status ?? 'error' });
  }
  if (!response.body) throw Object.assign(new Error('This browser could not read the live response.'), { code: 'STREAM_UNAVAILABLE' });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let completed = null;
  let streamError = null;
  const dispatch = (frame) => {
    let event = 'message';
    const data = [];
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) data.push(line.slice(5).trimStart());
    }
    if (!data.length) return;
    const payload = JSON.parse(data.join('\n'));
    if (event === 'delta') onDelta(payload.text ?? '');
    else if (event === 'done') completed = payload;
    else if (event === 'error') streamError = Object.assign(new Error(payload.error?.message ?? 'The model could not complete the response.'), { code: payload.error?.code ?? 'REQUEST_FAILED', status: payload.status ?? 'error' });
  };
  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, '\n');
    let boundary;
    while ((boundary = buffer.indexOf('\n\n')) !== -1) {
      dispatch(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 2);
    }
    if (done) break;
  }
  if (buffer.trim()) dispatch(buffer);
  if (streamError) throw streamError;
  if (!completed) throw Object.assign(new Error('The live response ended before completion.'), { code: 'STREAM_INCOMPLETE' });
  return completed;
}

export async function mapConcurrent(items, limit, callback) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      await callback(items[index], index);
    }
  });
  await Promise.all(workers);
}

export const localStatus = (error) => error?.status === 'timeout' ? 'timeout' : 'error';
export const keyForModel = (model, keys) => keys[model.provider]?.trim() ?? '';
export const resultKey = (reviewerModel, targetModel) => `${reviewerModel}::${targetModel}`;
