# Offline fakes convention (C-0013-2)

Every dev path that touches an external service (R2, Cloudflare Images, Mux, Turnstile, Resend, Neon) has either:

1. an in-process fake in this folder (`tests/unit/fakes/<service>.ts`) exposing the same interface the app code depends on, or
2. a documented skip: `describe.skipIf(!process.env.UB_LIVE_<SERVICE>)(...)` with a reason string.

`tests/unit/setup.ts` replaces global `fetch` with a function that throws, so a forgotten real call fails the test instead of
silently reaching the network. Live-service tests are opt-in via the `UB_LIVE_*` environment variable names (no values committed).
