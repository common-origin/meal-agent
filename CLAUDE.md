# CLAUDE.md

## What this is

Meal Agent is a multi-user, AI-powered weekly meal-planning app for households (built with Next.js/React/TypeScript, Supabase Postgres + Auth, and Google Gemini). A household configures family settings (cuisine, dietary needs, budget, cooking skill/effort, household size) and the app composes a weekly dinner plan from a recipe library plus AI-generated recipes, explains *why* each meal was chosen, estimates cost against real Coles product prices, and produces an aisle-grouped shopping list. Secondary features: pantry scanning from photos, recipe extraction from arbitrary URLs, swap/regenerate flows, and privacy-first local analytics. Target user: a family/household member planning what to cook and shop for each week, not a general recipe-browsing audience.

## Where things live (read the file, don't rely on this doc for depth)

- **`PRODUCT.md`** — *why* this exists and what it needs to achieve, from the project owner directly. Read this before `ARCHITECTURE.md`: if the two ever disagree, `PRODUCT.md` wins.
- **`.github/ARCHITECTURE.md`** — system architecture, layer breakdown, data flow, DB schema. Rewritten as part of #35 to match reality, including the parts that aren't clean (storage layering, no scheduling) — no longer needs the same "treat with suspicion" caveat this line used to carry, but verify against code if something here seems off, same as any doc.
- **`.github/DEVELOPMENT.md`** — day-to-day dev workflows, testing, common tasks, ingredient-analytics workflow. Merges what used to be a separate QUICK_START.md.
- **`.github/AI.md`** — Gemini API setup and troubleshooting. Merges what used to be separate AI_SETUP.md/DEBUGGING_AI.md files.
- **`.github/DESIGN_SYSTEM_MIGRATION.md`** — component migration tracker (version number here is also stale, see below).

Retired as of #35, don't recreate:
- **Deleted outright** (living docs meant to reflect current state, which is exactly the job that failed): `.github/PROJECT_STATUS.md`, `.github/README.md` (a hand-maintained status/roadmap and a second doc index, both already stale and duplicating what `PRODUCT.md`/`CLAUDE.md`/GitHub Issues now cover live) and `.github/API_REFERENCE.md` (a 919-line hand-maintained function reference that documented types and functions — `RecipeFilters`, `saveFavorites()`/`loadFavorites()` — that don't exist anywhere in the codebase; not just stale, fabricated). Git history has all three if ever needed.
- **Moved to `.github/archive/`** (point-in-time planning docs, matching this repo's existing convention there — see the Phase 1/2 docs already present): `COPILOT_BUILD.md` (pre-build bootstrap playbook), `PHASE_3_CHECKOUT_INTEGRATION.md` (research now tracked as issue #36), and `PROJECT_INSTRUCTIONS.md` (another pre-build planning doc — describes an `/onboarding` route that was never built and treats already-shipped features as future work; despite its name it was never "current conventions").

## Known drift — verify before trusting

The docs above are not kept in sync with the code. Confirmed discrepancies (as of 2026-09-25):

- **Design system version**: `.github/archive/PROJECT_INSTRUCTIONS.md` (archived, not current) and `DESIGN_SYSTEM_MIGRATION.md` say v1.14.0 — the installed version in `apps/web/package.json` is several majors later and moves regularly. `DEVELOPMENT.md` was rewritten as part of #35 to point at `package.json` instead of stating a version, precisely to stop this from recurring there. Always check `package.json` directly, not prose in any doc, for the real version.
- **Gemini model names**: since #83 the only source of truth is `apps/web/src/lib/ai/models.ts` (every AI call goes through `runAiTask` in `lib/ai/run.ts`). `.github/archive/PROJECT_INSTRUCTIONS.md` (archived, not current) still says `gemini-2.0-flash-exp`; ignore it. If `ARCHITECTURE.md`'s task table ever disagrees with `models.ts`, `models.ts` is right.
- **Scheduling**: `schedule.ts` is still just client-side "plan your week" reminder logic. There is no server-side cron for the product (no Vercel cron config; the only scheduled GitHub workflow is `.github/workflows/uptime.yml`, the health-check heartbeat for the admin dashboard, #248) — don't assume "scheduling" mentioned in docs implies real scheduling infrastructure exists. Tracked in issue #4. (The ICS calendar export this bullet used to also flag as missing now exists — see `apps/web/src/app/api/plan/ics/[token]/route.ts`, issue #3, merged.)

## Dev conventions worth knowing up front

- **Package manager is PNPM (v9+/v10+), not npm or yarn** — this is a PNPM monorepo (`apps/web`, `packages/utils`). Use `pnpm`, not `npm install`/`npx`.
- **TypeScript strict mode, no `any`** (`tsconfig.json` has `strict: true`, and `lib/` has zero `any` usage today — keep it that way). Use `import type { ... }` for type-only imports (already the convention throughout `lib/`), not a plain `import`.
- **Build UI from `@common-origin/design-system` components, styled with its tokens only.** (Paths are from the repo root: pnpm installs the package in `apps/web`, not the root.)
  - Before choosing a component, read `apps/web/node_modules/@common-origin/design-system/COMPONENTS.md`, then the entries for the components you use.
  - Before choosing a token, read `apps/web/node_modules/@common-origin/design-system/TOKENS.md`, then the entries for the categories you use.
  - The `common-origin` skill (`.claude/skills/common-origin`, a link into the installed package) has the full workflow. The link only resolves after `pnpm install`, so run that first in a new worktree. Those files always match the installed version; any component list written into a doc in this repo doesn't.
- **`eslint` must report nothing from `@common-origin/*` rules.** Fix a finding with the token or component its message names. Where a raw value or native element is right, disable that one rule on that line, with the reason after `--`.
- Client components need `"use client"` (Next.js App Router, file-based routing).
- Run `pnpm test` before assuming changes to `lib/` are safe. The suite is expected to be fully green (CI runs it as part of the required `build` check), so treat any failure as real.
- **All new work goes through a PR — never commit directly to `main`.** Create a feature branch, push it, and open a PR with `gh pr create` even for small changes like a doc update. This applies to Claude Code sessions too.
- **`main` has branch protection**: the `build` CI check is required before merge (no required reviews — solo-maintained repo).
- **Dependabot PRs for routine bumps auto-merge** once CI passes (`.github/workflows/dependabot-auto-merge.yml`): any GitHub Actions version bump, or a patch/minor npm dependency bump. A major npm/pnpm version bump is left for manual review — CI passing doesn't guarantee a major bump is safe.
- **Run `/code-review` on every PR before merging, and address its findings.** It's the only review step: GitHub Copilot's automatic PR review has been decommissioned for this repo (2026-10), so don't wait for or request one. CI passing means it builds, not that it's correct — automated review has caught real bugs multiple times in this repo's history (an actually-broken rate limiter that silently never engaged; false "pure function" and file-location claims written into `ARCHITECTURE.md`/`AI.md` and merged before being checked closely enough). Use a higher `/code-review` effort level (up to `ultra`) for larger or higher-risk changes. This applies to Claude Code sessions too — don't skip the review just because CI is green.

## Project board — keep it current as part of the work

All work is tracked on the [Meal Agent project](https://github.com/users/common-origin/projects/2). Its README defines the statuses, fields (Priority, Category, Size, weekly Cycle) and the weekly rhythm. The board is only useful if it's true, so update it at the moment things happen, not afterwards. Use `scripts/project-item.sh <issue> Field=Value …`; it adds the issue to the project if needed and looks up IDs by name. It needs a `gh` token with the `project` scope (`gh auth refresh -s project`).

- **Picking up an issue:** only take issues in **Ready**. Ready means the issue has the problem, *Decisions (settled)* and *Done when*, so it can be completed without asking questions. Implement the settled decisions as written. If one proves infeasible, choose the closest alternative that still meets *Done when* and explain it in the PR, rather than stopping to ask. When you create the branch, run `scripts/project-item.sh <N> Status="In progress"`. Keep at most 3 items In progress.
- **Opening the PR:** put `Closes #<N>` in the body so merging closes the issue (the board then moves it to Done automatically), and run `scripts/project-item.sh <N> Status="In review"`.
- **Blocked on the owner** (a migration to run in the Supabase SQL editor, an API key, assets, a product call): comment the exact ask on the issue, then run `scripts/project-item.sh <N> Status="Needs owner"`. Don't leave it silently In progress.
- **Raising a new issue:** add it with every field set, e.g. `scripts/project-item.sh <N> Status=Backlog Priority=P2 Category=Bug Size=S`. Mark it **Ready** only if it meets the Ready bar above; otherwise use **Backlog**. If it belongs to an existing initiative (a parent issue with Category *Initiative*, e.g. #97), add it as a sub-issue of that parent.
