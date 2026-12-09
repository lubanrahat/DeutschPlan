export type ApiPageMeta = {
  page?: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
};

export type ApiPage<T> = {
  data: T;
  meta: ApiPageMeta;
};

async function request(
  input: string,
  init?: RequestInit,
): Promise<{ payload: unknown; response: Response }> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "same-origin",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload as { error?: { message?: string } } | null)?.error?.message ??
      (response.status === 401
        ? "Your session expired. Please sign in again."
        : "Something went wrong. Please try again.");
    throw new Error(message);
  }

  return { payload, response };
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const { payload } = await request(input, init);

  // Unwrap the `{ data, error, meta }` envelope, but keep a `data: null`
  // response as null — `??` would otherwise fall back to the envelope itself
  // and callers would treat "no active session" as a truthy object.
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "data" in payload
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

/**
 * Same envelope handling as `apiFetch`, but keeps the pagination `meta` that
 * list endpoints return alongside their rows.
 */
export async function apiFetchPage<T>(
  input: string,
  init?: RequestInit,
): Promise<ApiPage<T>> {
  const { payload } = await request(input, init);

  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "data" in payload
  ) {
    const envelope = payload as { data: T; meta?: ApiPageMeta };
    return { data: envelope.data, meta: envelope.meta ?? {} };
  }

  return { data: payload as T, meta: {} };
}

export function jsonBody(value: unknown): RequestInit {
  return { body: JSON.stringify(value) };
}
