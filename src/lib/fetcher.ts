export async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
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
      payload?.error?.message ??
      (response.status === 401
        ? "Your session expired. Please sign in again."
        : "Something went wrong. Please try again.");
    throw new Error(message);
  }

  // Unwrap the `{ data, error, meta }` envelope, but keep a `data: null`
  // response as null — `??` would otherwise fall back to the envelope itself
  // and callers would treat "no active session" as a truthy object.
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "data" in payload
  ) {
    return payload.data as T;
  }
  return payload as T;
}

export function jsonBody(value: unknown): RequestInit {
  return { body: JSON.stringify(value) };
}
