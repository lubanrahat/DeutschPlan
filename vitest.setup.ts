// Tests must not touch a real database or mail provider. `pg` opens
// connections lazily, so a placeholder URL is enough for modules that only
// import the Drizzle client at evaluation time.
process.env.DATABASE_URL ??=
  "postgres://test:test@127.0.0.1:5432/deutschplan_test";
process.env.BETTER_AUTH_SECRET ??= "test-secret-value-that-is-long-enough-1234";
process.env.BETTER_AUTH_URL ??= "http://localhost:3000";
process.env.NEXT_PUBLIC_APP_URL ??= "http://localhost:3000";
