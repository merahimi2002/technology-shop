<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project conventions

Before any code or UI change, read the project documentation index in [md/README.md](md/README.md), then read the documents relevant to the task. For UI work, read [md/DESIGN_SYSTEM.md](md/DESIGN_SYSTEM.md) and the UI checks in [md/DEVELOPMENT.md](md/DEVELOPMENT.md). For behavior or data-flow changes, read the relevant section of [md/ARCHITECTURE.md](md/ARCHITECTURE.md).

Use the shared [Title component](components/title.tsx) for page titles throughout the project, including storefront, account, and admin pages. Follow its documented [gradient and entrance motion](md/DESIGN_SYSTEM.md#shared-heading-title).

Use npm only. Keep package-lock.json. Read md/README.md and md/TECH_STACK.md before changes. Use stable compatible releases, NextAuth (not Better Auth), Oxlint, and a lightweight Vitest setup. Keep project documentation in root md/.

Get the project owner's explicit permission before modifying `package.json`, including changes made indirectly through npm commands.

Organize documentation by topic: development, architecture, design system, technology stack, and security. Update the relevant existing document instead of creating a Markdown file per component or page. Keep md/README.md as the documentation index and maintain internal links when reorganizing files.

Use daisyUI themes and standard component classes. Keep only brand color overrides in styles/brand-themes.css. Do not recreate a parallel token generator or global input/button styles.

Use Tailwind utilities as the primary styling approach directly in JSX. Use standard daisyUI classes for components and theme colors. Reserve handwritten CSS for effects or behavior that utilities cannot express clearly, such as complex gradients, masks, and product image cropping. Do not move ordinary layout, spacing, typography, or responsive rules into CSS or hide them behind @apply.

For all UI changes, follow the [design system rules](md/DESIGN_SYSTEM.md#ui-and-motion-rules):

- Follow the page locale by default. Persian uses RTL and right alignment. English uses LTR and left alignment. Use logical Tailwind utilities so layout follows the locale. Keep email addresses readable left to right in both languages.
- Support light and dark modes with semantic daisyUI theme colors.
- Include entrance motion for product lists and card skeletons for their asynchronous loading states. Reuse the storefront loading frame, card skeletons, and entrance motion. Support the development skeleton preview and respect reduced-motion preferences.
- Reuse shared project components and standard daisyUI components first. When a needed component is not covered, use shadcn components that follow the project's direction and daisyUI theme colors.

Run the [pre-commit UI checks](md/DEVELOPMENT.md#pre-commit-ui-checks) in the browser once the affected UI is ready and before committing a substantial set of UI changes. Group related edits across messages into one review.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
