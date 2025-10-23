# Repository Guidelines

## Project Structure & Module Organization
- `app/`: Next.js App Router (pages, layouts, route groups). Example: `app/admin`, `app/events`, `app/login`, global styles in `app/globals.css`.
- `components/`: reusable UI and domain components; primitives live in `components/ui/`.
- `hooks/`, `lib/`, `types/`: custom hooks, API/util helpers, and shared TypeScript types.
- `public/`: static assets. `middleware.ts`: edge auth/routing hooks.
- Imports: use alias `@/*` (e.g., `import { cn } from '@/lib/utils'`).

## Build, Test, and Development Commands
- `npm run dev`: start local dev with Turbopack at http://localhost:3000.
- `npm run build`: create a production build.
- `npm start`: run the built server.
- `npm run lint`: run ESLint with Next.js config.
Note: No test script is defined yet.

## Coding Style & Naming Conventions
- Language: TypeScript (strict). Framework: Next.js 15, React 19, Tailwind CSS.
- Files: kebab-case (`user-info-card.tsx`); components/functions: PascalCase/camelCase; hooks: `useSomething`.
- Imports: prefer `@/components/*`, `@/lib/*`, `@/types/*` over relative chains.
- Styling: Tailwind utilities; reuse primitives in `components/ui/*` and helper `cn`.
- Linting: keep code `npm run lint`-clean before pushing.

## UI Components (shadcn/ui) & Reuse
- We use shadcn/ui primitives. Prefer extending components in `components/ui/*` over creating new ones.
- Reuse existing components to stay consistent:
  - File uploads: `components/ui/file-upload.tsx` (+ `components/ui/file-upload-example.tsx`).
  - Date pickers: `components/ui/date-picker.tsx` or `components/ui/datetime-picker.tsx`.
  - Searchable selects: `components/ui/search-select.tsx`, `components/ui/user-search-select.tsx`.
- Favor composition (props/slots/styles) instead of duplication.

## Testing Guidelines
- Current state: no test runner configured. If adding tests, prefer Vitest + React Testing Library; colocate as `*.test.ts(x)` next to source.
- Focus on critical flows (auth guard, `lib/*` API utils, date/file utilities). Target ≥70% coverage once introduced.
- Example script to add later: `"test": "vitest --run"`.

## Commit & Pull Request Guidelines
- Commits: follow Conventional Commits where possible (`feat:`, `fix:`, `chore:`, `docs:`). Example: `fix: scrollbar styles in admin`.
- Messages: concise, imperative; add context when touching UI/UX.
- PRs: include summary, linked issues, screenshots/GIFs for UI, test/validation steps, and confirm `npm run lint` + `npm run build` pass.

## API & Auth (fetchAPI)
- No Next.js API Routes in this app; we call an external API.
- Use `lib/api-request-utils.ts` and `fetchAPI` for authenticated requests (handles token/refresh and cookies). For public calls, use `fetchWithoutAuth`.
- Example: `const res = await fetchAPI('/projects', { method: 'GET' }); const data = await res.json();`

## Security & Configuration Tips
- Secrets live in `.env`; only expose client vars with `NEXT_PUBLIC_` prefix. Never commit `.env`.
- Use a single package manager; this repo favors npm (`package-lock.json`).
- Respect route protection: `middleware.ts` and `components/auth-guard.tsx` enforce access patterns.
