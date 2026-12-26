# Storefront and Admin Roadmap

Last reviewed: 2026-11-20. This file tracks planned work and implementation milestones. Active account and admin features are documented in [Architecture: admin panel access](ARCHITECTURE.md#admin-panel-access).

- [ ] Store management tools in the admin panel.

Future product and order lists should use [shared pagination](DESIGN_SYSTEM.md#shared-pagination). Product image storage is tracked in [TODO](TODO.md#storage-and-image-uploads).

## Visual homepage builder

- [x] Inventory the six existing sections and their content editors. Preserve the current homepage as the default.
- [x] Define a typed module registry, per-instance settings and validated layout revisions.
- [x] Add admin-only draft saving, atomic publication and previous layout recovery.
- [x] Render the storefront from published modules with existing loading and motion behavior.
- [x] Add Content management > Homepage, module library, reordering, duplication, visibility, editing and removal.
- [x] Connect a live storefront preview with desktop, tablet and phone widths.
- [x] Localize both directions, document content ownership and verify tests, types, lint and browser behavior.
