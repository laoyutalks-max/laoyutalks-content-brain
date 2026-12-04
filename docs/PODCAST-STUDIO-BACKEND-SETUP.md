# Podcast Studio backend scaffold

This scaffold is not deployed and is not yet connected to the static UI.

## Hosting and privacy
GitHub Pages is public static hosting and cannot protect a private creator workspace. Host the authenticated creator application on a separate private-capable origin, and keep the marketing website on GitHub Pages. Configure Worker CORS to that exact app origin. The prototype page's noindex setting is not authentication.

## Supabase
1. Create a dedicated Supabase project.
2. Disable public sign-ups in Supabase Auth. Create the one approved owner account through the Supabase dashboard; the frontend requests magic links only for existing accounts.
3. Review and apply supabase/migrations/202612040001_podcast_studio.sql.
3. Enable approved sign-in methods and configure redirect URLs for the authenticated creator app.
4. Configure private storage buckets for audio, video, thumbnails and exports. Do not make buckets public.
5. Test RLS with two separate user accounts. The initial auth trigger creates one workspace per new user; invitations and shared workspaces require a separately reviewed feature.

## Creator frontend configuration
The page uses `podcast-studio-config.js` for public browser configuration. Populate only these values after creating the services:
- `supabaseUrl`: Supabase project URL
- `supabaseAnonKey`: Supabase publishable/anon key (this is public by design; database RLS and the Worker owner allowlist provide access control)
- `apiBaseUrl`: deployed Worker API origin, for example `https://your-worker.example.workers.dev`

Never place a Supabase service-role key, voice/video provider key or other privileged secret in this file. It is served to every browser visitor. The page stays locked when any configuration value is missing.

## Cloudflare Worker
1. Install Wrangler in your development environment.
2. From worker/, set secrets using Wrangler secret storage: SUPABASE_URL, SUPABASE_ANON_KEY and OWNER_USER_ID (the Supabase auth user UUID for the sole authorized workspace owner). The Worker fails closed if OWNER_USER_ID is missing or does not match the signed-in account.
3. Set APP_ORIGIN in wrangler.toml to the exact authenticated app origin.
4. Deploy to a development environment first. Configure Cloudflare rate limiting and redact authorization headers from logs.
5. Test unauthenticated, malformed, oversized, cross-workspace and provider-failure requests.

The Worker validates access tokens through Supabase Auth's /auth/v1/user endpoint and forwards the user's JWT to Supabase REST. Database access remains subject to RLS. It deliberately does not use a service-role key. Generation endpoints return HTTP 501 until provider adapters and job processing are implemented.

## Scaffolded endpoints
- GET /api/v1/episodes
- POST /api/v1/episodes
- PATCH /api/v1/episodes/:id
- GET /api/v1/episodes/:id/script
- PUT /api/v1/episodes/:id/script

All require a valid Supabase access token in the Authorization header.

## Before production
- Add verified auth session handling in the creator frontend; a hidden URL, noindex, client-side password or localStorage is not access control.
- Add storage policies and short-lived signed URL endpoints.
- Add Cloudflare rate limiting, abuse monitoring and quotas.
- Add a job queue, idempotency keys, retry/backoff and provider callbacks.
- Add audit logging for sensitive writes and downloads.
- Review voice likeness permissions, provider data processing terms, copyright, retention and deletion.
- Add automated tests for RLS, authentication, API validation, CORS, error handling and account isolation.
- Keep provider secrets in server-side secret stores only.
