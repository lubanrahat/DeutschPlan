import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { requireApiSession } from "@/lib/auth-server";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "REQUEST_FAILED",
    public details?: unknown,
  ) {
    super(message);
  }
}

export type ApiMeta = {
  page?: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
};

export function ok<T>(data: T, meta?: ApiMeta, init?: ResponseInit) {
  return NextResponse.json(
    { data, error: null, ...(meta ? { meta } : {}) },
    {
      ...init,
      headers: {
        "Cache-Control": "no-store",
        ...init?.headers,
      },
    },
  );
}

export function fail(
  message: string,
  status = 400,
  code = "REQUEST_FAILED",
  details?: unknown,
) {
  return NextResponse.json(
    { data: null, error: { message, code, details } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof HttpError) {
    return fail(error.message, error.status, error.code, error.details);
  }
  if (error instanceof ZodError) {
    return fail("Please check the submitted values.", 422, "VALIDATION_ERROR", {
      issues: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  console.error("[deutschplan:api]", error);
  return fail("Something went wrong. Please try again.", 500, "INTERNAL_ERROR");
}

export async function getApiUser() {
  const session = await requireApiSession();
  if (!session) {
    throw new HttpError(401, "Please sign in to continue.", "UNAUTHORIZED");
  }
  return session.user;
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.", "INVALID_JSON");
  }
}

export function getPagination(searchParams: URLSearchParams) {
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(searchParams.get("pageSize") ?? "20", 10)),
  );
  return { page, pageSize, offset: (page - 1) * pageSize };
}

export function parseQuery<T>(
  schema: {
    safeParse: (
      value: unknown,
    ) => { success: true; data: T } | { success: false; error: ZodError };
  },
  searchParams: URLSearchParams,
): T {
  const raw: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    raw[key] = value;
  });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw parsed.error;
  }
  return parsed.data;
}
