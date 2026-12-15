export const REMOTE_API_ORIGIN = 'https://chromatype-studio-2.ai.studio';

interface BridgeWithApi {
  isNativeAndroid?: () => boolean;
  requestRemoteApi?: (method: string, pathAndQuery: string, jsonBody: string) => string;
}

function getBridge(): BridgeWithApi | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { AndroidNativeBridge?: BridgeWithApi }).AndroidNativeBridge;
}

export function isBundledNativeAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(getBridge()?.isNativeAndroid?.() && window.location.hostname === 'localhost');
}

export function apiUrl(pathAndQuery: string): string {
  if (!pathAndQuery.startsWith('/')) return pathAndQuery;
  return isBundledNativeAndroid() ? `${REMOTE_API_ORIGIN}${pathAndQuery}` : pathAndQuery;
}

export async function apiFetchJson(
  pathAndQuery: string,
  options?: {
    method?: 'GET' | 'POST';
    body?: unknown;
    headers?: Record<string, string>;
  },
): Promise<{ ok: boolean; status: number; text: string; contentType: string }> {
  const method = options?.method || 'GET';
  const bodyStr =
    options?.body !== undefined
      ? typeof options.body === 'string'
        ? options.body
        : JSON.stringify(options.body)
      : '';

  const bridge = getBridge();
  if (isBundledNativeAndroid() && typeof bridge?.requestRemoteApi === 'function') {
    const rawResp = bridge.requestRemoteApi(method, pathAndQuery, bodyStr);
    if (rawResp) {
      try {
        const parsed = JSON.parse(rawResp) as {
          status?: number;
          contentType?: string;
          body?: string;
          error?: string;
        };
        const status = typeof parsed.status === 'number' ? parsed.status : 0;
        if (status > 0) {
          return {
            ok: status >= 200 && status < 300,
            status,
            text: parsed.body || '',
            contentType: parsed.contentType || 'application/json',
          };
        }
      } catch {
        // fallback to standard fetch below
      }
    }
  }

  const res = await fetch(apiUrl(pathAndQuery), {
    method,
    headers: {
      ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
      Accept: 'application/json',
      ...(options?.headers || {}),
    },
    ...(method === 'POST' ? { body: bodyStr } : {}),
  });

  const text = await res.text();
  return {
    ok: res.ok,
    status: res.status,
    text,
    contentType: res.headers.get('content-type') || '',
  };
}
