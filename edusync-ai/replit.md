# EduSync AI

## Overview

EduSync AI is a full-stack web platform that converts YouTube videos and PDFs into "Student Success Kits" — AI-generated summaries, MCQs, and Urdu/Roman Urdu translations powered by Google Gemini. Designed for Pakistani students and teachers.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/edusync-ai)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: Google Gemini 2.5 Flash (via Replit AI Integrations)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Architecture

- `artifacts/edusync-ai/` — React + Vite frontend served at `/`
- `artifacts/api-server/` — Express API server at `/api`
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-client-react/` — Generated React Query hooks
- `lib/api-zod/` — Generated Zod validation schemas
- `lib/db/src/schema/kits.ts` — Kits table schema
- `lib/db/src/schema/conversations.ts` — Conversations table (Gemini)
- `lib/db/src/schema/messages.ts` — Messages table (Gemini)
- `lib/integrations-gemini-ai/` — Gemini AI client + batch utilities

## API Endpoints

- `GET /api/kits` — list all kits
- `POST /api/kits` — create a kit (triggers async AI processing)
- `GET /api/kits/:id` — get a single kit (poll for status)
- `DELETE /api/kits/:id` — delete a kit
- `GET /api/stats` — dashboard statistics

## Kit Generation Flow

1. User submits YouTube URL or pastes PDF text
2. API creates kit record with status "processing"
3. Background job calls Gemini to generate summary, MCQs, Urdu/Roman Urdu translations in one JSON prompt
4. Kit record is updated to "completed" with AI content
5. Frontend polls every 2 seconds until done

## Environment Variables (auto-managed)

- `DATABASE_URL` — PostgreSQL connection
- `AI_INTEGRATIONS_GEMINI_BASE_URL` — Gemini proxy URL (auto-set by Replit)
- `AI_INTEGRATIONS_GEMINI_API_KEY` — Gemini API key (auto-set by Replit)
- `SESSION_SECRET` — Session secret

## Notes

- The `@google/*` package is bundled by esbuild (removed from externals list) since it's a pure JS package
- The orval zod output only exports from `generated/api.ts` — the `types/` folder is not generated (removed schemas option to avoid duplicate exports)
- Gemini processes YouTube videos directly by URL; PDF processing uses pasted text
