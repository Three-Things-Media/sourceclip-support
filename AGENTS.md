# AGENTS.md

This file provides guidance to coding agents (Claude Code, Cursor, Codex, Copilot, etc.) working with this repository. Human contributors: read [`CONTRIBUTING.md`](./CONTRIBUTING.md) first.

## Issue Tracker (Linear)

Work on this support site is tracked in Linear: team SourceClip Support (`SCS`), through the `linear` MCP server. Follow
the issue rules in the platform `AGENTS.md` (**Issue Tracker: Linear**). The
app's own public roadmap and feedback posts are product content for SourceClip
users, not the internal issue tracker.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | **Nuxt 4** (Vue 3 + Nitro engine) |
| UI | **shadcn-vue** (new-york style) + **Tailwind CSS v4** + **Lucide icons** (current local stack; see note below) |
| State | **Pinia** |
| SEO | **@nuxtjs/seo** |
| Auth | **better-auth** (email/password + Google OAuth + GitHub OAuth + admin plugin) |
| Database | **PostgreSQL** (Drizzle ORM, postgres-js driver) |
| Deployment | CF Workers / Docker (Nitro preset switching) |
| Package Manager | **pnpm** |

The UI row describes the current local stack in `app/components/ui/`, not a
platform standard. New or changed UI follows the platform Shared UI Policy in
`$TTM_PLATFORM_ROOT/AGENTS.md` and
`$TTM_PLATFORM_ROOT/specs/shared-ui-v1/spec.md` (shared tokens
`@three-things-media/ui-tokens`, shared Vue controls `@three-things-media/ui-vue`).
The app has not migrated to the shared UI packages.

## Platform Boundaries

Identity and sessions use app-owned Better Auth. The owner approved this
exception on 2026-12-26 for apps that may be outsourced or sold; see
`$TTM_PLATFORM_ROOT/docs/service-boundary-contracts.md`. It covers identity and
sessions only. Do not replace it with shared Accounts unless the owner decides
otherwise.

## Development

```bash
pnpm install                    # Install deps (postinstall runs nuxt prepare)
pnpm dev                        # Dev server at http://localhost:3000
pnpm build                      # Production build
pnpm preview                    # Preview production build

# Database (requires DATABASE_URL env var)
pnpm generate:migration         # Generate Drizzle migration after schema changes
pnpm migrate                    # Run database migrations

# Cloudflare Workers deployment
pnpm build:cf                   # Build with NITRO_PRESET=cloudflare-module
pnpm deploy:cf                  # Deploy .output to CF Workers via wrangler

# Quality gate (local-quality is the only CI; set TTM_PLATFORM_ROOT)
pnpm check                      # format, lint, type-check, tests
pnpm quality                    # full gate: build, Fallow, knip, audit, runtime test
pnpm test                       # node:test against a throwaway local PostgreSQL + pgvector
```

## Architecture

### Frontend (`app/`)

- `pages/` — File-based routing: home, login, post detail (`p/[slug]`), roadmap, admin dashboard (`dashboard/*`)
- `layouts/` — `default` (public pages) and `dashboard` (admin)
- `components/ui/` — shadcn-vue base components (no prefix, `pathPrefix: false`)
- `composables/` — `useApiFetch` (request wrapper), `useAuth` (auth state), `usePermission` (permissions)
- `stores/` — Pinia stores: `board`, `postDetail`
- `lib/md-editor-helper.ts` — Workaround for md-editor-v3 nested in shadcn Dialog (prevents internal popups from closing the outer Dialog); read this first when hitting similar issues

### Backend (`server/`)

API routes follow Nuxt file-based routing (`server/api/`), organized by resource:

- `auth/[...all].ts` — better-auth catch-all handler
- `boards/` — Public board list
- `posts/` — Post CRUD + voting
- `posts/[postId]/comments/` — Comment CRUD
- `comments/[id]/` — Comment edit, delete, like
- `admin/` — Admin APIs (boards, posts, changelogs, help, widget management); reads require org membership (`requireOrgMember`), writes require `requireOrgPermission(event, { feedlog: ['moderate'] })`

Initial default boards, the welcome post, and the welcome changelog are inserted by migration `server/db/migrations/0003_seed_defaults.sql`; there is no seed API route.

Server utilities (`server/utils/`, auto-imported by Nitro):
- `auth.ts` — `getUserSession()`, `requireAuth()`, `requireLocalSession()`, `requireOrgPermission()`, `requireAuthInOrg()`, `requireOrgMember()`, `requireOrgOwner()`, `getOrgMemberRole()` (session and org-aware auth helpers)
- `db.ts` — `useDB()` returns Drizzle instance
- `slug.ts` — Slug generation

### Database

- **Connection**: `server/db/index.ts`, using `postgres` driver + `drizzle-orm/postgres-js`
- **Schema**: `server/db/schemas/index.ts` as entry point, defines board, post, comment, commentLike, vote tables and all relations
- **Auth Schema**: `server/db/schemas/auth.ts` (better-auth-owned tables: user, session, account, verification, organization, member, invitation)
- **Migrations**: `server/db/migrations/`, managed via `drizzle-kit generate` and `drizzle-kit migrate`
- **Drizzle Config**: `drizzle.config.ts`, schema path is `./server/db/schemas/index.ts`
- **ID Strategy**: Business tables use UUIDv7 (time-ordered), auth tables use text IDs
- **v0.2 additions**: `pgvector` extension + similar-merge tables (`post_embedding`, `duplicate_group`, `duplicate_member`, `duplicate_suggestion`) in `server/db/schemas/index.ts`; embeddings use OpenAI `text-embedding-3-large` at 768d

### Auth

- **Server**: `server/utils/better-auth.ts` — better-auth instance with Drizzle adapter + email/password + Google OAuth + GitHub OAuth + admin, organization, anonymous, bearer, and customSession plugins
- **Client**: `app/lib/auth-client.ts` — `createAuthClient()` with `adminClient()`, `organizationClient()`, and `customSessionClient()`
- **API Route**: `server/api/auth/[...all].ts` — catch-all route proxying to better-auth

### Shared Code (`shared/`)

Nuxt 4 `shared/` directory (importable from both frontend and backend):
- `schemas/` — Zod validation schemas (board, post)
- `types/` — TypeScript type definitions (board, comment, pagination, post)

## Code Conventions

- TypeScript throughout
- Existing UI components live under `app/components/ui/`; follow the platform Shared UI Policy for new or changed UI
- `~~/` alias points to project root (for server-side imports like `~~/server/db`, `~~/server/utils/auth`)
- `@/` or `~/` alias points to `app/` directory (for frontend imports)
