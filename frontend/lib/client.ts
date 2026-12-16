export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Calls the API from the browser, turning failures into messages fit to show. */
export async function send<T = void>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (response.ok) return data;
  const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
  // The rate limiter's own message is not written for people.
  if (response.status === 429 && (!message || /^Throttler/.test(message))) {
    throw new ApiError('Too many attempts. Please wait a minute and try again.', 429);
  }
  const safe = response.status < 500 || response.status === 501 || response.status === 503 ? message : undefined;
  throw new ApiError(safe ?? 'Something went wrong. Please try again.', response.status);
}

export const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
