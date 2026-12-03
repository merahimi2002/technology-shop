# Technical Backlog

This file tracks remaining technical work. Active features are described in [Architecture](ARCHITECTURE.md), and upcoming pages are listed in the [roadmap](ROADMAP.md).

## Storage and image uploads

Category and product images use private Supabase Storage. The storefront serves the current image of a saved category and the saved gallery of an active product through separate routes. See [Architecture: catalog management](ARCHITECTURE.md#catalog-management).

- [ ] Support localized alternative text for storefront product images.
- [ ] Add a durable retry mechanism for cleanup of unreferenced category and product images. Current cleanup is best effort.
