import { sql } from "drizzle-orm";

import { db } from "@/db";
import { fail, ok } from "@/lib/api";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return ok({ status: "ok", database: "connected", timestamp: new Date().toISOString() });
  } catch {
    return fail("Database check failed.", 503, "SERVICE_UNAVAILABLE");
  }
}
