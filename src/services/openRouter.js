import {
  OPENROUTER_API_KEY,
  OPENROUTER_URL,
  OPENROUTER_MODEL,
  SYSTEM_PROMPT,
  APP_REFERER,
  APP_TITLE,
} from '../config';

const REQUEST_TIMEOUT_MS = 20000;

/**
 * Requests a reply from OpenRouter.
 * @param {{role: 'user'|'assistant', content: string}[]} history
 * @param {AbortSignal} [externalSignal] aborts the request (e.g. on unmount)
 * @returns {Promise<string>}
 */
export async function fetchAIReply(history, externalSignal) {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key missing. Set it in src/config.js.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener?.('abort', onExternalAbort);

  const messages = SYSTEM_PROMPT
    ? [{ role: 'system', content: SYSTEM_PROMPT }, ...history]
    : [...history];

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': APP_REFERER,
        'X-Title': APP_TITLE,
      },
      body: JSON.stringify({ model: OPENROUTER_MODEL, messages }),
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      // Non-JSON body; handled below.
    }

    if (!response.ok) {
      throw new Error(data?.error?.message || `OpenRouter error (HTTP ${response.status})`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('OpenRouter returned an empty response.');
    }
    return content.trim();
  } catch (error) {
    if (error.name === 'AbortError') {
      const aborted = new Error(externalSignal?.aborted ? 'Request cancelled.' : 'Request timed out.');
      aborted.name = externalSignal?.aborted ? 'AbortError' : 'TimeoutError';
      throw aborted;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener?.('abort', onExternalAbort);
  }
}
