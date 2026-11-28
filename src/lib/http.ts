export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
    this.name = "HttpError";
  }
}

export async function request<T = void>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) throw new HttpError(response.status);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function sendJson<T = void>(input: string, method: string, body: unknown): Promise<T> {
  return request<T>(input, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function httpStatusOf(error: unknown): number | undefined {
  return error instanceof HttpError ? error.status : undefined;
}
