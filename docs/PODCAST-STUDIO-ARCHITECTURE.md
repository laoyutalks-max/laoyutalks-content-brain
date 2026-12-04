# LAOYUTALKS Podcast Studio — backend integration architecture

## Current prototype boundary
The first UI iteration is a static page (podcast-studio.html) with browser-local episode storage. It contains no live AI generation, no cloud sync and no authentication. It is marked noindex, but **noindex is not access control**. GitHub Pages serves repository content publicly; do not put confidential scripts, private assets or credentials here.

## Target private-workspace architecture
Use a separate authenticated application/API layer for the production workspace. Keep the public GitHub Pages site as the marketing/content surface only.

### Suggested components
- **Identity:** Supabase Auth or equivalent OIDC provider. Require sign-in and enforce owner/role authorization on every API request.
- **API gateway:** Cloudflare Workers (or equivalent server-side runtime). Validate sessions, authorize workspace ownership, apply rate limits, validate payload sizes and call provider APIs.
- **Database:** Supabase Postgres. Tables: workspaces, episodes, episode_scripts, voice_profiles, storyboard_scenes, generation_jobs, publishing_packages, audit_events.
- **Media storage:** private object-storage bucket. Use short-lived signed URLs; never expose bucket credentials.
- **AI script provider:** server-side adapter for the selected LLM. Store provider configuration and model identifiers server-side.
- **Voice provider:** server-side text-to-speech adapter. Store generated audio in private media storage.
- **Video provider:** server-side video-generation adapter. Store scene outputs in private media storage.
- **Job orchestration:** asynchronous job queue with states queued, running, succeeded, failed, cancelled; support retries and provider request IDs.
- **Publishing:** initially export-ready metadata and media packages. Add platform OAuth/API publishing only after permissions and scopes are reviewed.

## API contract (proposed)
All endpoints require an authenticated session and workspace authorization:
- GET /api/v1/episodes — list the signed-in user's workspace episodes.
- POST /api/v1/episodes — create episode metadata.
- PATCH /api/v1/episodes/:id — update title, topic, series, language or status.
- PUT /api/v1/episodes/:id/script — save approved script version.
- POST /api/v1/episodes/:id/script/generate — enqueue script generation.
- POST /api/v1/episodes/:id/voice-jobs — enqueue host voice generation.
- POST /api/v1/episodes/:id/video-jobs — enqueue storyboard/video generation.
- GET /api/v1/jobs/:id — read authorized job state and output references.
- POST /api/v1/episodes/:id/export — prepare a downloadable package.

## Data and security controls
1. No API key, service-role key, provider secret, owner key or signing secret in HTML, JS, CSS, Git history or browser storage.
2. Enforce authentication and row-level/workspace authorization server-side; hiding a link or checking a client-side flag is not security.
3. Use private storage, short-lived signed URLs, TLS, input validation, request size limits and rate limits.
4. Record consent/ownership for uploaded voice likenesses and media. Do not clone a real person's voice without permission.
5. Keep generated content, source prompts and media private by default. Define retention and deletion controls before production launch.
6. Separate dev/staging/prod credentials and environments. Never use real secrets in preview builds.
7. Add audit events for sign-in, generation requests, downloads, status changes and deletion.
8. Review provider terms, data processing terms, regional storage and copyright before selecting production providers.

## Recommended delivery sequence
1. Approve UI and workflow.
2. Choose identity/database/storage providers and deployment host for the authenticated app.
3. Implement authentication, workspace ownership, schema and API gateway.
4. Connect script generation and add prompt/version history.
5. Add voice generation, then video generation through queued jobs.
6. Add publishing exports, observability, backups, retention and security tests.
7. Run a private pilot. Only then link the authenticated workspace from the main LAOYUTALKS site.

## Acceptance checks
- Unauthenticated requests cannot list, read, update or generate content.
- A user cannot access another workspace by changing an episode or workspace ID.
- No secrets appear in source, built assets, network responses or logs.
- Provider timeout, invalid input, rate limit and failed jobs show recoverable errors.
- English and Chinese scripts render correctly.
- Export includes only assets the authenticated user is authorized to access.
- Private storage objects cannot be fetched without a valid short-lived signed URL.


## Authenticated frontend connection

The Studio page now includes an email magic-link sign-in gate using Supabase Auth (existing accounts only), a public client configuration template (podcast-studio-config.js), and a Worker API client for listing/creating/updating episodes and saving/retrieving scripts. The page remains locked if any public configuration value is missing. Episode metadata and script content are loaded from Supabase through the authenticated Worker; they are no longer stored in browser localStorage. Storyboard edits remain a local prototype, and voice/video/publishing integrations are not active. Host the creator app on a separate controlled origin and set the Worker APP_ORIGIN to that exact origin before deployment.
