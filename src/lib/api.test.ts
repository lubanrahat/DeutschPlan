import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  fail,
  getPagination,
  handleApiError,
  HttpError,
  ok,
  parseQuery,
} from "@/lib/api";

describe("API response envelope", () => {
  it("wraps success data with a null error and no-store cache header", async () => {
    const response = ok({ hello: "world" }, { page: 1 });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({
      data: { hello: "world" },
      error: null,
      meta: { page: 1 },
    });
  });

  it("wraps errors consistently", async () => {
    const response = fail("Nope", 403, "FORBIDDEN", { reason: "owner" });
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      data: null,
      error: {
        message: "Nope",
        code: "FORBIDDEN",
        details: { reason: "owner" },
      },
    });
  });
});

describe("API error handling", () => {
  it("maps HttpError to its status and code", async () => {
    const response = handleApiError(
      new HttpError(404, "Task not found.", "TASK_NOT_FOUND"),
    );
    expect(response.status).toBe(404);
    const payload = await response.json();
    expect(payload.error.message).toBe("Task not found.");
    expect(payload.error.code).toBe("TASK_NOT_FOUND");
  });

  it("maps Zod errors to 422 with flattened issues", async () => {
    const schema = z.object({ title: z.string().min(2) });
    const parsed = schema.safeParse({ title: "a" });
    if (parsed.success) throw new Error("expected failure");

    const response = handleApiError(parsed.error);
    expect(response.status).toBe(422);
    const payload = await response.json();
    expect(payload.error.code).toBe("VALIDATION_ERROR");
    expect(payload.error.details.issues[0].path).toBe("title");
  });

  it("hides unexpected internal errors behind a generic 500", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = handleApiError(new Error("database exploded"));
    expect(response.status).toBe(500);
    const payload = await response.json();
    expect(payload.error.message).not.toContain("database exploded");
    expect(payload.error.code).toBe("INTERNAL_ERROR");
    spy.mockRestore();
  });
});

describe("query helpers", () => {
  it("parses pagination with safe bounds", () => {
    expect(getPagination(new URLSearchParams("page=3&pageSize=50"))).toEqual({
      page: 3,
      pageSize: 50,
      offset: 100,
    });
    expect(getPagination(new URLSearchParams("page=0&pageSize=500"))).toEqual({
      page: 1,
      pageSize: 100,
      offset: 0,
    });
  });

  it("converts URLSearchParams to a validated object", () => {
    const schema = z.object({
      status: z.enum(["completed", "not_started"]),
      page: z.coerce.number().int().default(1),
    });
    const result = parseQuery(schema, new URLSearchParams("status=completed"));
    expect(result).toEqual({ status: "completed", page: 1 });
    expect(() =>
      parseQuery(schema, new URLSearchParams("status=deleted")),
    ).toThrow();
  });
});
