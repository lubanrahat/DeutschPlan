import { afterEach, describe, expect, it, vi } from "vitest";

import { apiFetch, jsonBody } from "@/lib/fetcher";

function mockFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ data: null, error: null }),
    ...response,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiFetch", () => {
  it("unwraps the data envelope and sends same-origin credentials", async () => {
    const fetchMock = mockFetch({
      json: async () => ({ data: { id: "abc" }, error: null }),
    });

    await expect(apiFetch<{ id: string }>("/api/v1/tasks")).resolves.toEqual({
      id: "abc",
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/v1/tasks");
    expect(init.credentials).toBe("same-origin");
    expect(init.headers["Content-Type"]).toBe("application/json");
  });

  it("throws the server error message when the response is not ok", async () => {
    mockFetch({
      ok: false,
      status: 403,
      json: async () => ({
        data: null,
        error: { message: "Task belongs to another user.", code: "FORBIDDEN" },
      }),
    });

    await expect(apiFetch("/api/v1/tasks/1")).rejects.toThrow(
      "Task belongs to another user.",
    );
  });

  it("falls back to a session message on 401 without a body", async () => {
    mockFetch({
      ok: false,
      status: 401,
      json: async () => {
        throw new Error("no json");
      },
    });

    await expect(apiFetch("/api/v1/dashboard")).rejects.toThrow(
      "Your session expired. Please sign in again.",
    );
  });

  it("passes through a raw payload without an envelope", async () => {
    mockFetch({ json: async () => ({ status: "ok" }) });
    await expect(apiFetch("/api/v1/health")).resolves.toEqual({ status: "ok" });
  });

  it("serializes JSON bodies", () => {
    expect(jsonBody({ title: "Review" })).toEqual({
      body: JSON.stringify({ title: "Review" }),
    });
  });
});
