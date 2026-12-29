# Design System and UI Standards

This is the topic reference for appearance, color, brand identity, typography, motion, and reusable components. Do not create a separate Markdown file for every component; add guidance to this document or [ARCHITECTURE.md](ARCHITECTURE.md).

## UI and motion rules

Uploaded slides reuse ProductHero, including the glass podium, draggable artwork, contact shadow, GSAP transitions and progress ring. Transparent group artwork fits the stage with its bottom edge on the podium. The homepage slider centers image-only slides. Optional localized copy uses Title and Subtitle, and a linked GradientButton appears when configured. The [slider editor](#slider-editor) reuses `ImageEditor`.

On the home page, the hero navigation dots, progress ring, and vertical scrollbar thumb use the active theme's `accent` color. The active dot is fully opaque and the inactive dots are dimmed.

### Shared form conventions

Product create and edit forms validate with the shared Zod schema on Save. The form uses `noValidate` so browser popups do not intercept submission. Required attributes and asterisks remain. Localized `FormError` messages appear beside invalid fields or in the variants section for cross-field rules, and update as the user corrects the form. An empty stock field stays empty for validation. The server validates the same schema again. A conflicting unique name is shown under its field, and duplicate SKUs are shown under each affected variant's SKU field, including duplicates within the draft and conflicts with saved variants.

Product fields allow typing and pasting past the limit. Zod shows an inline message as soon as a field exceeds its maximum length or value. Only that message includes the numeric limit. Required and format messages explain the actual problem without listing the limit. The limit message clears when the value returns within range, and saving still requires all values to pass validation.

Category create and edit forms use the same behavior for Persian name, English name, and unique name. They validate with the shared category Zod schema on the client and server. Required and format errors appear on submit, length errors appear as soon as the limit is exceeded, and a conflicting unique name is shown under its field.

These rules are required for every existing and new project form:

- Mark required fields with an asterisk beside the label using `accent` in the admin panel and `primary` elsewhere. Use the shared `RequiredFieldLabel` and the native `required` attribute. Server validation must also enforce required values.
- Optional fields have no asterisk. Do not add a generic “asterisked fields are required” note; the marker beside each field is sufficient.
- Validation errors and warnings use the shared `FormError`, with a soft appearance, an icon the same size as the text, and content-sized width. Errors use the `error` color and `alert` role; correctable typing warnings use the `warning` color and `status` role.

### Shared image editing and display

The product create and edit forms show an optional gallery above the name fields. Up to six slots use the shared `ImageEditor` and theme-aware preview. The numbered selector moves a slot to its chosen position. The editor's optional `onRemove` callback removes the entire slot from the draft using the standard trash button. Edits, order changes, and removals are applied when the product is saved. Gallery slots wrap at narrow widths, and the development skeleton mirrors the current slot count.

The add-image tile sits beside the gallery slots and opens the shared editor. The products table shows the first saved image at 40 px beside the name, using the same theme-aware fallback as the categories table. The list skeleton reserves the thumbnail space.

Keep the selected circuit artwork with brand logo and `NO IMAGE` text in light and dark versions at `public/images/no-image{,-dark}.{svg,png}`. Outputs are transparent and 512×512, and logo geometry comes from `public/logo.svg`. Unselected designs and duplicate versions were removed. Artwork is native SVG with no external source.

### Admin catalog views

Use the shared GSAP hook in `components/admin/use-catalog-motion.ts` for catalog grids, publication panels and editor sections. Capture card bounds before column or panel count changes so retained items move from their visible positions. Animate preview wrappers separately from fixed image angles so clearing the GSAP transform leaves the final angle unchanged. Keep entrance delays capped at five intervals for cards and eight for table rows. Table rows, selection lists and newly added form groups use the shared CSS entrance with bounded delays. Keep drag transforms independent, skip skeletons and respect reduced motion.

Products and categories open in table view. Place the compact icon-only switch immediately before the gradient create button. Use primary for the table and accent for cards. Mirror the thumb in RTL, expose the checked state to assistive technology and respect reduced motion.

In card view, place the shared radio control above the grid. It sets a maximum of one to four columns, defaulting to three. Narrow containers reduce the count automatically. Use tinted showcase headers, 80 px uncropped thumbnails and the shared image fallback. Category cards link to the filtered product list. Product cards retain the lowest active variant price, active stock total, variant count, rating, status, moderation links and pending counts. Both views keep edit and delete controls.

Render skeletons in the selected layout. Preserve the current item count during development preview and show at most five placeholders during initial list loading. Keep pagination inert while loading and announce the localized busy state.

For image-free non-circular frames, the shared `NoImage` uses `public/images/no-image.png` in light mode and `public/images/no-image-dark.png` in dark mode. It follows the resolved app theme (`useTheme` and `SITE_THEMES`); changing theme immediately changes the image and does not depend on locale or a separate system setting. Missing or failed real images use this asset. Do not replace it with an image/folder icon in category forms or tables. Translate accessible alt text for the current locale. Account avatars retain the initial/icon fallback.

The category create/edit skeleton corresponds to three inputs, image controls, preview, and buttons. It follows the form's grid and responsive sizes, has `role="status"` and `aria-busy`, and does not animate in reduced-motion. Dev mode uses the route-loading skeleton.

Across the project, show and preview images with `components/ui/image-preview.tsx` (`ImagePreview`) and select/edit images with `components/ui/image-editor.tsx` (`ImageEditor`). Cropping uses shared `ImageCrop`. Extend these components for new behavior; do not create parallel controls or fallbacks. Logos and fixed decorative images are not user image inputs.

Use `components/ui/image-editor.tsx` for image inputs in forms; do not create a parallel account, category, or future-form control. Follow the shared account photo pattern: edit and delete/undo-delete buttons above the preview, a daisyUI modal with file selection, crop, zoom, and horizontal/vertical position controls. Profile frames are circular and category frames rounded. Confirming the modal updates only the local selection; the form confirmation saves the change.

Account and category image display/fallback uses shared `ImagePreview`. The account avatar keeps the name/icon and brand gradient; category images use `object-contain`. `ImageCrop` owns the canvas and crop controls. Text comes from the `imageEditor` catalog; direction and colors follow the current locale and theme.

This document describes the current implementation; earlier experiments have been replaced.

### Core rules

Start every storefront page with a banner as the first section of the main content. Reuse the shared storefront banner and Title, and align both edges of the banner with the storefront menu. Give each following section its own centered container with responsive gutters through the final section.

- In category forms, place the image input below the name fields. Do not show generic notes about asterisks or automatic unique-name generation; keep behavior in documentation. Shared errors use content-fit `w-fit` and `max-w-full`, not a full-width bar; long text wraps inside the same container.
- Names shown in lists depend only on the current locale: Persian uses `nameFa` and English uses `nameEn`. Do not show the other-language name below it or in a duplicate column. Keep both name inputs in admin forms for bilingual content.
- Mark required fields with `RequiredFieldLabel` and an accent-colored asterisk, and use the native `required` attribute. In categories, Persian name, English name, and unique name are required; image is optional. In products, names, unique name, category, status, and each variant's name/code/price/stock are required; descriptions are optional.
- Form errors use the shared `FormError` with `alert alert-soft alert-error`. `CircleAlert` is decorative and `1em`, matching the text size. The message has `role="alert"`, and multiline text sits beside the icon. Catalog and image-editor errors follow this convention.
- Tailwind CSS is the primary styling method; write utility classes directly in JSX.
- daisyUI is the source for themes, semantic colors, and standard components such as buttons, inputs, menus, and modals.
- Prefer shared project components and standard daisyUI components. If they do not cover a needed component, use shadcn with the page direction and daisyUI semantic colors.
- By default, follow the page locale: Persian is RTL/right-aligned and English is LTR/left-aligned. Use logical Tailwind utilities such as `text-start`, `justify-start`, and `ms-*`. Keep email readable LTR in both languages.
- Every UI change must work in light and dark modes. Use daisyUI semantic colors for text, background, borders, and states. Prefer standard daisyUI components and shared project components for buttons, forms, and modals.
- Implement layout, spacing, sizing, typography, color, responsive behavior, and interaction states with Tailwind. Custom values and variants are allowed when needed.
- Keep raw CSS for complex effects, masks, glass surfaces, browser compatibility, and image framing. Do not hide ordinary layout in CSS classes or `@apply`.
- Keep `styles/brand-themes.css` for theme settings and brand color overrides only; do not create a parallel token system or global button/input styles.
- Preserve semantic classes used by GSAP and custom selectors.
- Follow the [pre-commit UI checks](DEVELOPMENT.md#pre-commit-ui-checks) for browser verification of visual and motion changes.
- When adding a product list that loads asynchronously, include skeletons that match the card grid and reuse the storefront loading and entrance motion. Use the development skeleton preview and skip animation for reduced motion.

### Storefront product details

The page aligns with the storefront header width. A square gallery and an open information column sit side by side on desktop and stack on mobile. The current product name uses Accent in the breadcrumb above the shared animated title. Features use circle-check icons. An empty review state and up to four related product cards follow the main section.

Selecting a gallery thumbnail assigned to exactly one variant also selects that variant and updates its price and availability.

The Overview, Technical review, Customer reviews, and Questions tabs sit above related products. The tab strip uses the active theme's primary color to identify the selected tab. Overview opens by default and shows the product description. Technical review uses the shared name-and-value table, with wrapping cells and all rows in the normal page scroll. The panels transition in height and opacity when selected. Reduced motion switches panels immediately.

Review and question cards share the author row, title placement, and empty-state layout. The author avatar shows the uploaded profile photo when available, with an initial or account icon as the fallback.

The Questions tab lists cards for the current storefront language. Signed-in customers see a soft status alert at the bottom of each of their own question cards, below the store answer when present, and can submit another question from the same tab. Pending and rejected alerts explain that only the author can see the question on the storefront.

Each published answer is indented from the card's leading edge and shows the Tech Shop logo and name below the question text. The storefront shows the selected variant's crossed-out original price when set and calculates the discount badge from the current price.

The borderless five-star rating sits above the price, with each star filled in proportion to the score. Unrated products display five outlines and a localized label. The gallery uses a desktop column capped at 39 rem on extra-large screens. The Customer reviews tab shows approved comments, a localized sign-in link for guests, and a form or submission status for signed-in customers. The form uses the five-star daisyUI rating with native radio buttons. Customers see the status of their own review as a soft daisyUI alert with warning for pending, success for approved, and error for rejected. A successful submission immediately shows the pending alert.

An unavailable color keeps the add-to-bag control disabled and unselected. Choosing it never changes the existing bag selection.

The model selector uses the same daisyUI radio filter and soft error reset as admin lists, with soft secondary model options. Reset reveals all models while preserving the active variant and its price.

Variants with the same Persian and English model names share one model option. A single model appears as a label. Color options belong to the selected model, and selecting a color updates its gallery image, price, and availability.

On a variant change, the gallery image fades while the new price and color label fade into place. The stock stamp and swatch selection use short transitions. Reduced motion applies these updates immediately. An unavailable swatch has a diagonal error line and a localized stock label, and stays selectable on an available product so customers can view its gallery and price.

On product page entry, the gallery and product information appear in stages with a 700 ms upward fade from 1.5 rem below their final position. The shared title keeps its text reveal, and reviews and related products follow the main details. Reduced motion shows the page in its final position immediately.

The product details loading skeleton follows the gallery and information grid, including thumbnail slots, breadcrumb, title, price, variant controls, features, purchase actions, reviews, and related cards. The development switch uses the same skeleton with counts from the loaded product. Load-time counts are estimates. Reduced motion disables the skeleton pulse.

The loading frame keeps the outgoing layer in place as the skeleton and product content crossfade over 240 ms. If their heights differ, the frame eases between the measured heights. Reduced motion switches both layers and the frame size immediately.

An overflowing thumbnail strip uses a primary-colored scrollbar. It supports native scrolling and touch gestures, plus mouse dragging that leaves the selected photo unchanged. A quick mouse drag coasts briefly on release and eases to a stop. Reduced motion keeps mouse dragging direct.

The gallery includes images for all available color options. Selecting a variant updates the price and selects its cover image within the gallery. The Pale Gray MX Master 3S photos were sourced from [Xgear](https://xgear.net/products/chuot-khong-day-logitech-mx-master-3s), [Tehnomedia](https://www.tehnomedia.rs/proizvod/logitech-mx-master-3s-pale-grey-910-006560), and [Xuân Vinh](https://xuanvinh.vn/products/logitech-mx-master-3s).

The gallery shows additional views below the main image and highlights the selected thumbnail. The initial catalog photos were sourced from [Logitech mouse](https://www.logitech.com/en-us/shop/p/mx-master-3s.910-006556), [Logitech keyboard](https://www.logitech.com/en-us/shop/p/mx-keys-s.920-011558), [iSpot](https://ispot.sk/produkt/apple-airpods-max-usb-c-midnight/), [El Corte Inglés](https://www.elcorteingles.es/electronica/A52961956-auriculares-de-diadema-apple-airpods-max-2024-usb-c/), [iDevice](https://www.idevice.ru/catalog/apple/apple-air-pods/airpods-max-usb-c-2024/naushniki-apple-airpods-max-usb-c-2024-midnight), [MTA](https://mta.ua/ru/plansheti/827280-planshet-samsung-galaxy-x510-tab-s9-fe-wifi-6-128gb-gray), [Bechtle](https://www.bechtle.com/de-en/shop/samsung-galaxy-tab-s9-fe-128gb-grey--4758331--p), [Nintendo](https://www.nintendo.com/us/store/products/nintendo-switch-oled-model-white-set/), and [LDLC](https://www.ldlc.com/en/product/PB00536713.html).

On desktop, hovering over the main photo reveals a local magnification lens. The zoom dialog fits the photo without internal padding. Its soft-error close button and soft-primary arrows sit outside the photo. The left arrow advances and the right arrow goes back. At either end, the unavailable arrow is visibly dimmed. On touchscreens, the photo follows a horizontal swipe into the next or previous photo. The image and frame size ease between photos.

### Storefront product comparison

The header comparison dialog previews up to three products. The comparison link appears when at least two products are selected. When four or more products are selected, the link sits across from an ellipsis in the fourth row. The comparison page uses the shared title and a side-by-side table with product images, prices, availability, and aligned specifications. On narrow screens the table scrolls horizontally while the specification column stays at inline start. The comparison skeleton uses the selected column count and the shared loading frame and entrance motion.

### Homepage textures

The [home page](<../app/[locale]/(store)/page.tsx>) uses [decorative CSS masks](../styles/home-textures.css) behind the existing sections. A [GSAP timeline](../components/store/texture-motion.ts) lights adjacent cube faces in sequence and sends staggered radial pulses through the halftone corners. Scroll advances the wave and mouse proximity highlights individual shapes. The canvas pauses offscreen. Reduced motion and the development skeleton preview keep textures still. The reference swatches preserve the original concepts. Live colors follow the active theme.

The [best sellers panel](../components/store/best-sellers.tsx) contains the animated cube layer above its gradient and behind the heading and opaque product cards. Only the texture clips to the panel's rounded corners. The surrounding margins and latest products section stay clear.

| Design              | Reference                                                       | Placement                          |
| ------------------- | --------------------------------------------------------------- | ---------------------------------- |
| 4 · Isometric cubes | ![Cubes fading toward the center](assets/home-textures/4.png)   | Inside best sellers, primary color |
| 5 · Printed circuit | ![Circuit traces at opposite edges](assets/home-textures/5.png) | Saved for later                    |
| 7 · Halftone        | ![Tapered dots in opposite corners](assets/home-textures/7.png) | Categories, accent color           |
| 9 · Layered paper   | ![Curved layers with soft shadows](assets/home-textures/9.png)  | Saved for later                    |

### Homepage motion

[HomeMotion](../components/store/home-motion.tsx) keeps menu, hero and shared heading motion independent. GSAP ScrollTrigger links category, product, best seller and spotlight timelines to vertical scroll in both directions. Outside the showcases, each timeline runs from the top of the item reaching the bottom of the viewport to the bottom of the item reaching the top. Use a 0.18 second scrub to smooth changes in direction. Refresh positions after streamed content changes the page height.

Category icons expand in sequence. Latest product cards rise as their images zoom out to natural size and background circles move in opposite directions. Best seller images and details enter from opposite sides, with ranks settling beside the artwork. Keep text steady after entry and leave horizontal snap positions unchanged.

[Category showcases](../components/store/category-showcase.tsx) use `data-showcase-side` to coordinate each banner with its cards. The first and optional third use inline start. The second uses inline end. Direction follows the page locale.

- The banner image starts at a 16° tilt and straightens as a centered circular mask expands from 10% to 72%. The surrounding rings expand independently.
- Cards unfold in sequence from the banner side, rotating from 32° to face forward. Keep perspective fixed at 1100px throughout the turn to avoid a jump near the end. Animate the inner article so the carousel retains its snap positions.
- Each item settles when its top reaches 48% of the viewport height. Clamp the endpoint to the maximum scroll position so the last showcase can open fully. Scrolling back reverses the sequence.

Reading cards retain their one-time entrance. An IntersectionObserver staggers covers entering together by 65 ms, up to 325 ms. Only these covers use the curtain reveal, zoom and passing highlight.

### Product listing and detail motion

The all-products grid and related products reuse the homepage scroll controller. Cards rise in sequence while images settle at natural size and decorative rings move in opposite directions. Clamp the end of the animation to the available scroll distance so the last row stays readable.

On product pages, the main gallery image shrinks slightly as it scrolls out of view. Keep the magnifier and image in the same moving frame. Feature chips and information tabs enter in sequence. Price, variant controls and purchase actions stay independent of scroll progress. Respect reduced motion and skeleton preview across both routes.

### Other storefront pages

Category and wishlist grids reuse the product card sequence. The article archive uses the homepage reading entrance once per card. On article pages, the cover moves inside a clipped frame and text rises slightly with at least 80% opacity.

Cart and checkout animate product thumbnails while quantity controls and totals stay still. Comparison thumbnails scale into place and table rows fade in without moving columns. Account panels, password reset, offers and empty states use the shared CSS entrance once on mount.

Render content visible by default. Skip entrance motion during skeleton preview, locale transitions and reduced motion. Keyboard focus cancels an active entrance. Archive and publication previews retain the shared CSS entry where applicable.

### Storefront categories

The shopping bag dialog previews up to three cart rows with the same image, product link, and remove control as the other selection dialogs. Its button opens the full shopping bag whenever it contains products. With four or more rows, an ellipsis sits across from that button. Prices, quantity controls, and the total appear on the full shopping bag page.

The header wishlist dialog shows up to three saved products. When more are saved, an ellipsis and a gradient button lead to the dedicated wishlist page. The page uses the shared banner, catalog card grid, and loading frame.

The shopping bag shows each available variant’s unit price, quantity, and line total. Two soft buttons sit on either side of the count in a single rounded control that stays together on narrow screens. Quantity starts at one, and plus is disabled at the available stock. The cart summary sits beside the product rows on desktop and above them on mobile. When a product has a discount, its percentage sits on the photo and its original unit price is crossed out above the current price. The summary shows the original total, discounted total, and savings. The line and bag totals update together when quantity changes. Unavailable rows remain visible for removal and are excluded from the total.

The storefront header keeps its four links (all products, new arrivals, special offers and articles) visible in a second row on narrower screens. The mobile drawer also links to the same destinations. Header comparison, cart, and wishlist use the same Tabler scale, Phosphor cart, and heart icons and semantic colors as the product cards. These three soft buttons appear last in the header action group in reading order. Hover sets the icon and badge text to white. Each icon uses its filled variant and shows a badge at its top inline end when its list contains products. The control's accessible name includes the count.

The reading section follows best sellers. Use the shared Subtitle and Title above one to six linked cards with landscape covers, estimated reading time and a short summary. Link to the full article archive alongside the homepage heading. The archive opens with the shared CategoryBanner and dedicated 3:1 magazine artwork from `public/articles/archive-banner.webp`, followed by the same cards. Cards stack on phones. The readings panel shares the [slider editor](#slider-editor) layout, count radios, status badge and publication controls. Place New article beside Preview. Use GSAP to stagger new reading slots by 65 ms and reveal covers from the top. When the count changes, move retained cards from their current bounds to their new positions over 550 ms. Circular previews settle with a small overshoot. Stagger bilingual editor columns by 80 ms using the shared entrance motion. Reveal changed selections and empty states over 300 ms. Reduced motion skips these transitions. Each card supports selection, editing and removal from the homepage. The edit button opens the bilingual editor, which uses the shared ImageEditor with a 1200 × 800 landscape crop. Other editors retain their square crops.

Best sellers follow the latest products. The featured layout highlights the first card. The zigzag layout repeats the featured grid in two groups of five. The first card spans two rows at the inline start and the tenth spans two rows at the inline end on wider screens. The grid mirrors with the locale and stacks in product order on phones. Both featured and compact cards place the shared ProductCardActions controls in a vertical column at the inline end of the product details. The all-products link uses GradientButton. Compact discount badges use the same accent gradient as the latest product cards. The shared Subtitle with a trophy sits above Title and uses the category section’s entrance timing. The featured card and compact cards show localized positions only for ranked items. The shared loading frame supports skeleton preview, staggered entrance and reduced motion.

The home page's latest products section follows the category carousel. Its shared `Title` stays visible during loading. The shared loading frame crossfades card placeholders into a horizontal snap carousel over 240 ms. Keep the existing catalog cards unmodified. Show part of the next card on phones and up to four full cards on desktop. Touch, mouse drag and localized arrow buttons move through the list. Position markers and arrows appear only when it overflows. Cards rise and fade in over 280 ms with 55 ms between starts. The development switch previews the same skeleton at the loaded card count. Reduced motion skips the transition and pulse.

The shared storefront product card uses light and dark surfaces with a category-colored spotlight, three alternating positions for the decorative rings, and an optional discount tab. A sold-out card dims and desaturates its content and overlays a localized error-outline stamp over the image. The image uses the shared theme-aware fallback. The lower panel shows the localized category and product name, up to two lines of description, and the price. The optional discount tab uses white text and sits at the top inline start. Comparison, bag, and wishlist use icon-only buttons at the opposite corner. In-stock cards link to the product route while each icon remains an independent control. Their selected state is shared with the header dialogs. Each dialog lists the selected products with thumbnails, product links, and a labeled trash icon for removal. All three controls are disabled for sold-out products. The price in toman uses the lowest-priced active variant in stock, or the lowest-priced active variant when sold out. Hover lift and image zoom respect reduced-motion preferences.

The home page category section uses the same shared `Title` and `Subtitle` as the hero, with a stable heading outside the loading boundary. Its compact horizontal carousel shows circular category images from `ImagePreview` with centered names below. Images fill the circles and use the theme-aware fallback when missing. The subtitle sits above the title and both use the hero entrance timing. Visitors can swipe on touchscreens or drag the row with a mouse. Keyboard focus brings category buttons into view. The row uses the available section width whenever all categories fit. When the row overflows, its visible edge aligns with the center of the next photo. Category item sizes follow the same responsive sizes in both cases. Loading placeholders match the circular images and labels. Hover scaling respects reduced-motion preferences.

The reusable `CategoryBanner` uses the storefront header width and preserves the photo’s intrinsic 3:1 ratio so the complete artwork and logo stay visible. The title and subtitle use the shared text reveal on entry, and the product cards appear in stages. During a locale switch, the existing handoff keeps the banner visible and suppresses a replay of the entrance. On narrower screens, the breadcrumb and description sit below the image. The breadcrumb uses daisyUI Soft Accent (`badge badge-soft badge-accent`). A subtle Primary, Secondary, and Accent tint balances the photo, and a localized directional gradient keeps the text readable. All ten storefront categories use dedicated WebP artwork and localized descriptions mapped by category slug.

On the home page, the development switch replaces the category cards with the same circular image and label placeholders used during initial loading. The preview matches the loaded category count when the carousel has cards. The heading stays visible, and turning the switch off restores the cards.

The category skeleton reserves space for the banner and a responsive row of product cards. The product list streams separately from the banner. The category loading layers fade and ease between their measured heights over 340 ms. The banner and cards use an 850 ms entrance transition. The development skeleton switch previews the full category page, and reduced motion skips the transition and pulse.

### Shared pagination

All site lists use `components/pagination.tsx` and the range logic in `lib/pagination.ts`. This is the single reference for pagination behavior and appearance.

- Required props are `page`, `pageCount`, and `pathname`. `query` carries URL filters, `pageParam` names the page parameter, `scroll` controls scrolling, and `className` sets placement layout.
- Optional `pageSize` enables row-count selection; `pageSizeOptions` supplies choices and `pageSizeParam` names its URL parameter. Shared options are 1, 5, 10, 20, 50, and 100. The default is 5 for admin lists and 20 for storefront lists. Changing page size resets to page 1 and preserves search and filters.
- `total` displays the total result count for the current filter. All admin lists (users, products, categories) pass it to pagination. The counter is at the start, page numbers in the middle, and page-size selector at the end; at narrow widths these sections stack. Do not add a separate counter above the table.
- Show the current page and its immediate previous and next pages when available. Every gap outside that range uses an ellipsis, even if it represents only one page. On page 1 of a longer list, the visible range is 1, 2, and an ellipsis.
- First/last use double arrows; previous/next use single arrows. Boundary buttons are disabled. Empty and single-page lists retain page 1 and four disabled arrows.
- Number and navigation buttons use `btn-soft btn-primary`. Mark the current page with `aria-current="page"` and the shared primary/secondary/primary conic gradient. Links have accessible names; numbers and arrow directions follow the locale.
- Keep numbers centered and allow them to wrap when narrow. On wide screens the page-size selector sits beside the numbers; at smaller widths it moves to a separate centered row. The consuming page sets distance from the frame edge.

### Shared table

The category form has an optional image selector, a 96 px preview, and a delete control. Removal/replacement remains local until the form is confirmed. The category table shows a 40 px thumbnail beside the name. Missing or failed images use the selected brand artwork and `NO IMAGE` from shared `NoImage`, with light/dark selected by the current theme. Name and slug fields remain compact. Previews and thumbnails use `next/image` with `unoptimized` so requests to private image routes include the browser session.

Every project table, including users, products, categories, and future tables, must use `components/ui/table.tsx` and its compound components. Do not create a parallel table or skeleton. User, product, and category tables already use it. `TableViewport` owns horizontal scrolling, minimum height, and compact mobile-column state. Admin tables grow with their rows so vertical scrolling stays on the page. `Table` and `TableHeader` share row spacing, borders, and gradient header. `TableBody`, `TableRow`, `TableHead`, and `TableCell` are compound components; cell content, widths, sorting, and operations stay in the consumer. Preserve the result ref and user skeleton props. Do not build a visually parallel table. Categories, like users, place pagination below the frame.

Category table cells and headers follow locale direction: Persian is right-aligned, English left-aligned. The operation column has a primary pencil and error-colored trash button with matching tooltips. Edit opens the same form with existing data; delete has a separate confirmation modal. Category form buttons follow profile editing: cancel with an X using `btn-soft btn-error rounded-full`, then confirm with a check using `btn-success rounded-full`. The group is at the inline end (left in Persian, right in English). Name and slug fields are at most 18 rem wide; three columns on wide screens, two at medium widths, and one on mobile. Delete button and tooltip text simply say “Delete.”

### Admin panel

Use the shared mode switch and numbered rows in `components/admin/selection-panel.tsx` for curated product lists. Manual selections support pointer dragging, keyboard reordering and removal.

Use `AdminActionButton` for asynchronous save and confirmation buttons throughout the admin panel. During a request replace the leading icon with a same-size daisyUI spinner and keep the original label visible. Icon-only buttons show just the spinner. Preserve the idle dimensions, disable repeat submission and expose the localized pending label and `aria-busy` to assistive technology. Restore the original button on completion or failure.

All admin pages use one shared shadcn/ui Sonner toaster. Success uses the success color and a check icon. Errors use the error color and an alert icon. Both use a top-center soft pill with a separate leading icon and a four-second countdown bar spanning the full pill width. Size each pill to its message up to 48 rem or the available viewport width. Allow wrapping only when needed and keep the full message visible. It dismisses automatically without a close button. Reduced motion keeps the bar static. Keep field-specific guidance beside the invalid input after the toast disappears.

#### Catalog editors

Place the submit and cancel buttons opposite the title and reserve their space during loading. In category forms, show the image picker above both localized names and the slug.

The product editor begins with a tinted summary of the cover, name, slug, status, rating and variant count. Place the status radios and out-of-stock visibility switch directly below the summary inside the same card. Follow with the image gallery, product information, bilingual content, variants and recommendations. Group both names, slug and category in four columns on wide screens, two on smaller screens and one on phones. Keep the star rating, decimal input and rating source together. Each variant header shows its color, model and active switch. Mark selected images with a check.

Recommendations use an accent showcase header with the first product image, a manual or automatic switch and a count. Automatic mode previews up to four matching products. Manual mode uses the shared searchable picker and numbered draggable rows. Hide the picker at capacity. See [recommendation data flow](ARCHITECTURE.md#product-detail-recommendations).

#### Admin controls and lists

Use the shared `SearchableSelect` for growing category, product and author lists. The popover has a search input, a scrollable list, a check for the current selection and keyboard navigation. Pass `allLabel` for filters. Reserve space inside the filter beside the chevron for a localized `btn btn-square btn-xs btn-soft btn-error` × button. The trigger and clear button are siblings within one fixed-width wrapper so selecting or clearing a value leaves the width unchanged. Required editor fields omit both the all option and the clear button.

Product rows show five partially fillable stars with a localized numeric score for screen readers only. Unrated rows show only empty stars. Question (info) and review (secondary) buttons in the operations column show pending counts as badges.

The Customer reviews page uses the shared admin table and pagination. The table shows a linked product thumbnail and name, the customer's avatar, name and review date, a separate rating column, the review text, and moderation controls. The rating column uses the same five-star display as the product page, with a localized accessible score. The title and body each show up to 10 words. A single `CgNotes` button follows the ellipsis in the body, or in the title when only the title is shortened. It opens a dialog with the full review.

The current review status appears first as a colored icon, followed by a vertical divider and soft icon buttons for the other statuses. Approved uses a success check, pending uses a warning clock, and rejected uses an error cross. Each icon has a status tooltip on hover and keyboard focus. While a moderation change saves, the selected action's icon becomes a spinner.

Review filters follow the product list's rounded search and radio groups, with individual resets and a clear-all control. The loading skeleton keeps the same table columns. The development preview preserves the visible row count. The list defaults to five reviews per page and uses normal page scrolling.

The Questions page shares the review table, filters, skeleton, and icon-based moderation controls. Its answer status column uses soft success and warning badges for answered and unanswered questions. The reply icon or edit icon sits beside the current moderation status, before the divider, and opens the store answer form in its own dialog. The notes button opens a separate dialog with the full question title and text.

The product editor groups the bilingual descriptions under Overview and the bilingual feature rows under Technical review. Switching tabs preserves the draft. Saving opens the relevant tab when validation finds an error in its fields.

In product forms, center the active variant toggle against the stock input when they share a row. Cancel uses `btn-soft btn-error rounded-full` with an X icon. Save uses `btn-success rounded-full` with a check icon and shows a spinner while saving. The action group aligns to the inline end.

The product create and edit routes use the same skeleton as the development preview. It follows the responsive layout of the name fields, category, status radios, descriptions, variant controls, and action buttons. Route loading shows one variant. The development preview preserves the current number of variants. A translated loading message is available to screen readers, and reduced-motion mode disables the skeleton animation.

The product list uses a GradientButton beside the heading and a primary tooltip for each row's edit link. Route loading and the development skeleton switch follow the active list layout. The preview keeps the current row count and pagination summary. Initial loading shows up to five rows based on page size. Pagination is inert while the skeleton is visible.

The product list uses the admin search field style for its catalog search and the users page's daisyUI radio filters for status and category. The rounded search field has a magnifying-glass submit button and searches product names, unique names, and SKUs. Status and category use separate labeled groups with desktop dividers, immediate submission, and individual reset buttons. Search, selecting a filter, or resetting a group returns to page 1 and preserves the other active criteria and page size. Clear filters removes the search and both selections while preserving page size. Category labels follow the current locale.

Create and edit controls link to standalone pages in the shared admin frame. The back arrow beside each editor title returns to its list.

**Admin detail navigation**

On create and edit pages, pass the destination and localized label through the `back` prop of [AdminFrame](../components/admin/admin-page-frame.tsx). Place the link immediately before the shared Title. Show only `IoArrowRedoSharp` at 26 px in `text-accent`, pointing right in Persian and left in English. Keep the 44 × 44 px target transparent and borderless, with a visible keyboard focus outline. Use the localized label for both `aria-label` and `title`.

Return to the corresponding list in the current locale, even when the editor was opened directly. Omit the arrow on list pages.

| Editor under `/[locale]/admin/`                  | Return destination |
| ------------------------------------------------ | ------------------ |
| `products/new`, `products/[id]`                  | `products`         |
| `categories/new`, including edits with `?edit=…` | `categories`       |
| `slider-products/new`, `slider-products/[id]`    | `slider-products`  |
| `articles/new`, `articles/[slot]`                | `articles`         |

The sidebar is a tree. Parent nodes use daisyUI's standard `details/summary` menu behavior and are not links. Click or Enter/Space toggles the group without changing the URL. The submenu height and chevron animate for 200 ms when opening and closing, including in collapsed mode. Reduced-motion mode updates both immediately. The active route's group opens on entry or child navigation. In collapsed mode, parent and child remain accessible by icon and tooltip. A centered chevron below each parent icon shows whether the group is open. The parent control does not close the mobile drawer, while selecting a child link does. “Theme” is a child of “Settings”; the vertical gap between parent and submenu is 8 px. Leave 8 px between sibling submenu items.

The AccountAvatar fallback initial/icon sits in a separate span with `text-primary-content` and its own one-second color transition. It is independent from the root color transition and may finish after the root; perfect synchronization with the root is not the current contract. The local transition is disabled in reduced-motion.

AccountAvatar's background directly uses `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`. It consumes the current theme frame's colors; intermediate `--tw-gradient-*` variables are not involved. This is shared for photo-free avatars in the admin bar, storefront, and account page.

The sidebar's “Back to store” link has a fixed height of 44 px, single-line truncated text, and a non-shrinking icon. This prevents wrapping or movement while the sidebar width transitions.

Users and theme headings/subtitles live in the stable layout for each route and the shared AdminPageFrame; the main Title/Subtitle animation runs on page entry. Only content below the heading changes within the loading boundary. Data arrival, filters, and pagination do not remount the heading or restart its animation. Color, typography, and independent locale motion remain. The top-bar search row retains its 40 px space even on the theme page so mobile bar height stays fixed. “Settings” is a collapsible sidebar group, not a standalone view.

The user table area reserves at least `min(70dvh, 30rem)` from initial skeleton through real content so pagination does not jump when data arrives. It grows for longer content, up to 70% of viewport height. While moving between pages of the same list, the greatest observed height is retained. Changing filters, sort, row count, or frame width recalculates the reserved height; long content scrolls inside the area. Real results enter only with a 240 ms opacity transition; filters and table have no vertical entrance motion.

Sidebar and back-to-store tooltips use `tooltip-primary`, with primary background and primary-content text. They appear on the sidebar's left in Persian and right in English.

The content area moves with the sidebar and top bar during locale changes. In collapsed mode, sidebar labels and the back-to-store link use standard daisyUI tooltips on hover/focus. The wave canvas color reads the current theme color on every frame so it follows light/dark transitions.

Locale changes move the sidebar and top-bar groups with the home-page layout transition over 620 ms. Parent movement is subtracted from child movement so top-bar groups do not move twice. Under reduced motion, direction and language update immediately.

The shared account avatar is 40 px beside user names; without a photo it shows a name initial or icon. Table rows use translucent backgrounds, subtle separators, and soft hover feedback. Sidebar item spacing is 8 px. The wave button is 24 px, matching the visual surface of the locale flag.

The users page uses the shared frame. It shows Subtitle “Account administration” and Title “People & access” with the home page's shared motion and color; filters and table follow, with pagination at the bottom of the same frame. Role and status follow daisyUI's “Filter using HTML form, radio buttons and reset button” example. Each has its own `filter` form with radios and a `type="reset"` button using `btn-soft btn-error`. Group labels are bold and large, aligned with their options. A `divider-secondary` divider appears vertically between groups on desktop only; mobile has no line between filters. Clear-all uses `btn-soft btn-error` beside the groups, with a separate desktop divider. Selecting or resetting a group submits the Next.js form immediately and refreshes the table while preserving search and the other group. Clear-all restores the full user list.

Role badges show only the role name: owner uses the brand gradient, customer uses `badge-soft badge-info`, and admin uses `badge-soft badge-primary`. Membership dates use fully numeric day/month with leading zeros and LTR direction in both locales. The current account row uses `primary/12`. Role and status headers have ascending/descending sort controls and `aria-sort`; the sort control remains in the header and accessible on mobile.

The operation column is titled “Edit” with a pencil icon. Each non-owner row has three soft icon buttons, ordered by locale direction, for role change, enable/disable, and delete. Promotion uses a keyed user icon and success color; demotion uses a crossed-out user and error color; status uses a checked/crossed user; deletion uses a trash icon. Each tooltip matches its button, appears on hover/focus, and opens above the control. Operation controls follow locale direction: right-aligned in Persian and left-aligned in English. Each icon frame is 32 px with 8 px between icons. The owner row shows a non-clickable key and shield with an account-protection explanation.

Each operation has its own confirmation modal with the shared `glass-header` surface and 24 px corners. The operation icon appears before the title on a soft, matching surface. The modal shows action, account name, and effect. Cancel/confirm buttons are right-aligned in English and left-aligned in Persian. Cancel uses `btn-soft btn-neutral` so it remains distinct from the glass surface on hover in both themes. During submission, buttons and Escape-close are disabled. Errors appear inside the modal; success closes it. Deletion separately explains permanence and the restriction on accounts with orders.

The background toggle uses the shared brand gradient and changes its icon with wave state. Search follows locale direction and alignment. The collapse control uses `btn-soft btn-secondary` and double arrows. The back-to-store area is separated from navigation by a top border.

The user table header uses a medium gradient from `primary/16` to `secondary/16`, `base-content` text, primary icons and bold titles, a `primary/15` separator, and 14 px bold labels aligned to the locale start. The users, shield, status, calendar, and pencil icons are 16 px and decorative to screen readers. A 16 px vertical gap separates the header from rows; the header remains visible on mobile. The table frame has 16 px corners and a subtle border. Filters sit beneath the heading divider; the table frame is 16 px below filters and 12 px from mobile edges or 20 px on wider screens.

The dedicated admin top bar shows the page breadcrumb, search, theme control, locale switch, and admin profile on a glass surface. The breadcrumb wraps onto additional lines and places a closed folder at the first level, an open folder at the second, and a file icon at deeper levels. Search opens grouped results across admin pages, products, categories, and users from any admin screen. On mobile it moves to a second row. The wave button toggles the shared dotted background from the sign-in page. Dot size and contrast are stronger for the full-page admin surface. Turning the waves off removes the canvas and movement ring. Reduced-motion draws the wave statically.

Admin search uses the same full-width glass frame and animated Title and Subtitle as the products page. The active query appears above the results. Each group has a text heading and a neutral border. Result cards use `primary` for their tint, hover, and keyboard focus, with an `accent` leading border. The additional-results link uses a soft `secondary` button. Result cards show an `info` icon for admin pages or reuse the existing catalog thumbnails and account avatars. They show a route, unique name, or role below the main label, and wrap into columns based on the available width. Labels use their own text direction within the locale-aligned card. Chevron directions follow the locale. Empty states use a centered icon and message. The loading skeleton matches the card layout and stays static in reduced-motion mode.

The panel fills the viewport. The sidebar collapses to an icon rail at desktop widths and opens as a drawer from the same side on mobile. Sidebar, users content header, filters, and results use the storefront menu's glass surface. Heading and subtitle use Title and Subtitle. The daisyUI table retains its table structure on mobile and scrolls horizontally inside its frame; `table-pin-cols` keeps the first column (name, email, avatar) fixed at the locale start. On mobile, the initial first-column width is 176 px; name/email are single-line and truncated. After 12 px of horizontal scrolling, the column collapses to 72 px and shows only the avatar. Returning to the start restores details. Other headers scroll and do not appear beneath the pinned column. Desktop columns are not pinned. Email remains LTR regardless of page direction, and operations use confirmation modals.

Desktop sidebar width transitions over 240 ms. GSAP animates the mobile drawer and filters on entry and results when filters, sort, or page change. Motion runs only when `prefers-reduced-motion: no-preference`. The Next.js form sends filters through client navigation to the URL.

#### Customer views

Users, customer selections, reviews and questions share the [catalog view switch](#admin-catalog-views). Start in table view. Cards use one to four columns and a full-width tinted header. Show user sort buttons above the grid. Keep the same permissions and actions in both views. Reviews and questions show the linked product, author, date, highlighted text and moderation status.

Use staggered table rows, GSAP card entrances and a short rise and fade for dialog contents. Skip entrances for skeletons and respect reduced motion.

##### Customer selections

Place the name and LTR email below the avatar. Give the cart, wishlist and comparison sections primary, error and secondary accents respectively. Keep the count visible even when the list is empty. The cart badge totals units. Wishlist and comparison badges count distinct products.

- **Empty list** — Show the localized empty message.
- **One or two entries** — Show each thumbnail and full product label, including the quantity for cart items.
- **Three or more entries** — Keep the card free of internal scrolling. Show three overlapping thumbnails and a **View all** button. The [selection dialog](ARCHITECTURE.md#customer-selection-dialog) shows six entries per page with search and localized page controls.
- **Table view** — Keep all thumbnails available in their respective columns, with product labels on hover or keyboard focus.

### Shared heading: Title

Use `Title` for page titles throughout the project, including storefront, account, and admin pages. The component lives in `components/title.tsx` and can render from a server page. Product details place the breadcrumb directly above the animated title.

| Property      | Current behavior                                   |
| ------------- | -------------------------------------------------- |
| Element       | `h2` by default; `as` accepts `h1`–`h6`            |
| Size          | `clamp(1.5rem, 2.5vw, 2.25rem)`; normally 24–36 px |
| Direction     | `auto` by default; configurable                    |
| Persian       | Vazirmatn, natural tracking, line-height 1.6       |
| LTR           | Arial, `-0.025em` tracking, line-height 1.25       |
| Color         | Continuous gradient from the primary palette only  |
| Active motion | Scatter; asymmetric word translation and rotation  |

Gradient runs from `color-mix(in srgb, var(--color-primary) 65%, black)` to `color-mix(in srgb, var(--color-primary) 45%, white)`; secondary is not used. Each word's background uses the full shared heading width and an origin based on its position, so the gradient does not restart per word. `autoSplit` recalculates dimensions on resize and font load.

When split, `data-text-split` disables the parent's gradient and enables gradient only on words. `onRevert` removes the attribute and restores the plain text gradient. This prevents a black flash during transition and duplicate/overlapping text rendering.

Motion uses SplitText with `words,lines`; only words move. X range is ±48 px, y ±60 px, 2D rotation ±16 degrees, and `rotationX` ±65 degrees. Duration is 0.8 seconds with `power3.out`; randomized stagger spans 0.24 seconds.

```tsx
import { Title } from '@/components/title';

<Title as="h1">A choice for your desk</Title>;
```

Accepts `children`, `className`, and standard heading props. `active` defaults to true and `delay` to zero for sliders. The hero Title uses the selected product as `active` and a 0.58-second delay. Its entrance is separate from the grouped text animation; its exit is coordinated with the text.

### Shared subtitle: Subtitle

Path: `components/subtitle.tsx`. Client component for short copy and a replaceable icon. Accepts `children`, `icon`, `className`, paragraph props, `active`, and `delay`. The 16 px icon is fixed and decorative; the hero uses Store.

Special motion is based on [Split Special Characters](https://codepen.io/GreenSock/pen/KoJOJb); repeated and exploding text behavior is not used.

| Motion setting        | Current value                                                 |
| --------------------- | ------------------------------------------------------------- |
| Split                 | `chars`, grouping connected Persian parts with `specialChars` |
| Initial y translation | 10 px                                                         |
| Initial rotation      | 25 degrees                                                    |
| Duration              | 1.4 seconds                                                   |
| Stagger               | 0.1 seconds                                                   |
| Ease                  | `elastic.out(1, 0.3)`                                         |
| Hero delay            | 0.52 seconds                                                  |

The `specialChars` list is built from the text's words; spaces, diacritics, and half-spaces are preserved so Persian character connections do not break. Other characters use the standard SplitText split.

```tsx
import { Store } from 'lucide-react';
import { Subtitle } from '@/components/subtitle';

<Subtitle icon={<Store />}>The Tech Shop choice</Subtitle>;
```

### Shared text logic

Path: `hooks/use-text-reveal.ts`. Uses GSAP, `useGSAP`, SplitText, and IntersectionObserver. Motion begins only when active and in view. Cleanup runs when the component changes or unmounts. `aria: auto` keeps the full text for screen readers; text is readable without JavaScript, and entrance motion is disabled for reduced-motion.

Words and animated units use `inline-block`; transforms on an `inline` span do not render visually. The hook also supports `rotate`, but Title and Subtitle do not enable it.

### Shared button: GradientButton

Path: `components/gradient-button.tsx`. Built on daisyUI `btn btn-primary` and Tailwind utilities; the raw CSS hero button rule was removed.

The button content frame uses `inline-flex items-center justify-center gap-2` to keep text and icon fixed and vertically centered. The account-menu edit button uses the same shared frame.

The conic gradient's start position on the button and `before` layer is explicitly `from-0%`. In production, a zero default for a `length-percentage` property may compute to `0px`, which is invalid in `conic-gradient`; keep the explicit percentage. A 2026-11-06 browser review of the Webpack build confirmed valid `background-image` on all three buttons and their `before` layers.

| Property         | Current value                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------ |
| Default gradient | Conic, primary / secondary / primary                                                       |
| Alternate        | `gradient="linear"`; not used in the hero                                                  |
| Size             | 40 px high, 16 px horizontal and 8 px vertical padding                                     |
| Corners          | Fully rounded                                                                              |
| Icon             | Optional, 16 px; hero uses `ArrowLeft`                                                     |
| Type             | Defaults to `button`                                                                       |
| Other props      | `children`, `className`, `ref`, and standard button props such as `onClick` and `disabled` |

Each slide has one “Discover product” button, which opens that product's introduction. The second experimental button was removed.

On hover, the gradient rotates 180 degrees over 300 ms with `cubic-bezier(0.23, 1, 0.32, 1)`. It returns when the pointer leaves. This is independent of arrow and text motion.

The horizontal arrow starts to the left of the label. On hover it exits the button's left edge, and a second copy enters from beyond its right edge to the position before the label. Text also moves 24 px left. Arrow and text motion lasts 500 ms with `cubic-bezier(0.77, 0, 0.175, 1)`. The button itself clips the movement and keeps a fixed width. Both arrow copies are decorative and are not repeated for screen readers.

Hover runs only for precise pointers that support hover, on an enabled button, and with motion-safe. Reduced-motion and disabled state turn off the motion. Current arrow geometry is designed for the RTL hero button.

```tsx
import { ArrowLeft } from 'lucide-react';
import { GradientButton } from '@/components/gradient-button';

<GradientButton icon={<ArrowLeft />} onClick={openDetails}>
  Discover product
</GradientButton>;
```

### Completed reviews

- Six repeated transitions among all three products with intermediate-frame sampling: gradient remained intact and no extra word layer appeared.
- Browser review confirmed the conic gradient and its 180-degree hover rotation.
- Final arrow motion: first copy's position relative to the button's left edge moved from 16 to -32 px; second copy entered from beyond the right edge and text moved 24 px. Button width and 300 ms gradient duration stayed fixed.
- Clicking the button opened the introduction. Touch interaction on a physical phone was not checked.

## Themes and color

Installed daisyUI version is 5.7.50. This is the current theme appearance reference. Save flow and authorization are in [Architecture](ARCHITECTURE.md#navigation-and-shell); test results are in [Development: theme settings review](DEVELOPMENT.md#theme-settings-review).

### User options

The storefront appearance dialog has six cards in this order:

1. **Site default theme** — fixed first option, pairing `TechLight` and `TechDark`.
2. **Four admin themes** — the four saved official selections, in the same order.
3. **Custom color** — fixed last option, defaulting to brand colors.

`TechLight` and `TechDark` are not in the admin selection list and are not part of the four admin choices. Initial selection is `brand` with `mode=system`; a valid previous user choice is restored. Clicking an option changes appearance immediately. The header toggle changes light/dark mode while preserving the palette selection; official themes use the paired brand theme in the opposite mode.

Custom color exposes native primary and secondary inputs for both modes. Initial values are brand `DEFAULT_CUSTOM_COLORS`; changes apply immediately and are stored locally. Reset restores all four defaults. The custom card previews saved dark colors. Text color over a custom color is selected by black/white contrast.

### Choosing four admin themes

`/[locale]/admin/settings/theme` is under “Settings → Theme” for ADMIN and OWNER and lists 35 official daisyUI themes. Names come from `siteSettings.themeNames` in the Persian/English catalogs; data IDs and `data-theme` remain the official names. The same translations are used in the user dialog.

- Each card uses a native checkbox with a rounded radio appearance so four themes can be selected at once; there are no separate numbered positions.
- Selected themes appear first in selection order. Choosing a fifth removes the oldest entry and adds the new theme at the end.
- A click immediately previews the whole page. The four-item array saves automatically; fewer than four remain a draft.
- During save, cards are disabled and a spinner appears beside the counter. A successful save shows the shared admin toast. On failure, restore the last saved set and show an error toast.
- Selected-card opacity is 100%, other cards 60%. Hover or keyboard focus raises an unselected card to 100%; exit returns it to 60%. Opacity transitions over 250 ms with ease-out and is disabled in reduced-motion.

### Layout and controls

The page uses the shared `glass-header` frame, Title/Subtitle, and spacing of the users page. The grid has six columns on wide desktop, then four, three, and two at smaller widths. Internal grid scrolling was removed; only normal page scrolling remains.

All/light/dark filters and result count sit together with a vertical divider. **Site default theme** beside the count activates the provider's `brand` option without changing the four admin choices. A counter at the end of the same row uses LTR, Latin digits, and leading zeros such as `01/04` through `04/04`. Local search and user search were removed from this page; user search remains on the users page.

Root scrollbar space is fixed and sidebar links use `scroll=false`. Theme loading uses the same component, provider settings order, and final card sizes. Persian is RTL and English is LTR; colors and components come from daisyUI, with no parallel token generator.

### Main files

- `lib/site-theme.ts`: official list, rejecting Tech themes in admin selection, restoring choice, and bootstrap.
- `lib/theme.ts`: custom color defaults/validation and color stylesheet.
- `components/admin/theme-settings.tsx`: direct selection, oldest-theme replacement, filter, and reset to site default.
- `components/theme-switcher.tsx`: six options and custom color edit/reset.
- `components/theme-provider.tsx`: mode, color transition, local storage, and tab synchronization.
- `components/site-theme-provider.tsx` and `lib/site-settings.ts`: read shared settings at request boundary.
- `styles/brand-themes.css`: official theme activation and brand overrides.

## Visual identity

The approved mark is an angled wheeled cart with a TS monogram and translucent body. The circuit texture and fixed dotted-wave view from the sign-in page sit inside the body. Gradient endpoints use the active theme's primary and secondary colors. The monogram and dots use the active theme's `base-content`. The logo's CSS gradient sits behind the cart's SVG mask and transitions with day/night theme colors.

Brand geometry and base colors are retained; current theme-selection behavior is in [Themes and color](#themes-and-color). Experimental six-palette previews and inactive options 4–6 were removed from the generator; only site-used assets are produced.

### Usage

```tsx
import { Logo } from '@/components/logo';

// Follows the active site theme.
<Logo label={brandName} width={96} height={96} />;
```

The standalone SVG and generated favicon read TechLight colors from the same theme file and convert them to sRGB for image conversion compatibility.

### Files

- `public/logo.svg`: transparent SVG with `viewBox="0 0 140 140"`, no font or bitmap.
- `components/logo.tsx`: React version with two color props.
- `scripts/generate-logo.mjs`: shared generation source; change geometry here.
- `app/icon.svg` and `app/favicon.ico`: default brand versions; ICO sizes 16, 32, and 48.
- `public/favicons`: brand favicon assets; current provider uses `navy.svg`.

The favicon has a fixed light background so it remains visible in light and dark browser tabs. Current favicon stays fixed when the theme changes; the in-page logo follows the active theme.

Regenerate with `npm run assets:generate`. Real checks and limitations are in [Themes and color](#themes-and-color).

### Header and search layout

Desktop categories and menus sit in the main row between logo and controls. The English text below the logo was removed. The last control button opens search in a modal and focuses the field; `/` also opens it. The fixed desktop/mobile search field was removed. Submission closes the modal and shows the existing result state.

### Final selected color

Primary colors for light and dark are defined with OKLCH in the theme file. The secondary color is recorded in the next section. The comparison panel, sliders, and temporary overrides were removed; selected colors are in the main `TechLight` and `TechDark` themes.

### Secondary color and custom theme

This section records brand colors through 2026-11-05. The color interface was replaced by [global theme settings](#themes-and-color).

| Mode  | Final primary       | Final secondary           |
| ----- | ------------------- | ------------------------- |
| Light | `hsl(244 100% 36%)` | `#008879`                 |
| Dark  | `hsl(190 100% 55%)` | `hsl(169.49 100% 53.53%)` |

The internal default palette ID remains `navy`. Logo geometry is preserved; the SVG and default favicon were regenerated with the new primary color.

- Four theme cards use a two-by-two grid with 12 px gaps: three preset palettes and “Custom color.”
- Theme modal is at most 440 px wide, with 20 px padding and compact gaps.
- The custom card previews the saved primary and secondary colors for the active mode in the logo and swatches.
- Four native color pickers sit in one row; light/dark groups and reset icon fill the modal's inner width. Each group's pickers are centered with 4 px spacing.
- Swatches are 40 px squares with 8 px rounded corners. Border, inner padding, and native swatch shadow were removed in WebKit and Firefox; Firefox was not directly checked.
- Explanatory text above colors was removed; hue/saturation/lightness sliders and temporary test panels are not in the final version.
- Reset is an 18 px `RotateCcw` inside a 32 px circle. Background is `base-content/7`, with a header-like gradient hover. It restores all four `DEFAULT_CUSTOM_COLORS` and saves automatically.

Custom color is stored and validated as six-digit hex; text is black or white based on contrast. Save flow and bootstrap details are in [Architecture: interactions](ARCHITECTURE.md#interactions). A custom theme uses the default favicon.

The header, account modal, and main account page show the signed-in user's profile photo. On the main account page, the avatar precedes the heading/subtitle group. If the photo is absent or fails to load, show the name's first initial, or an account icon when the name is empty. The fallback has a primary/secondary gradient. The header uses daisyUI `avatar-online`. The account edit form has edit and delete buttons above the photo; edit opens the image selection/crop modal. The modal preview is at the start of the file-selection row and crop bars use the active primary color. Modal “Save” updates the preview beside the heading; form save commits it. Photo deletion is applied with form save and can be cancelled until then. Registration photo is optional and uses the same edit/delete buttons and image modal. Account create/edit forms show a circular crop preview to the left of the heading/subtitle. Dragging or position controls move the crop; a slider adjusts zoom. Saved image uses the same crop shown in preview. A standard daisyUI role badge sits opposite name/email in the modal. Name and email are single-line and truncate long text. Account modal buttons have standard size for every role and wrap at narrow width. Each modal button has an icon; at 360 px and below, the admin link label shortens. `CUSTOMER` is shown as “User” in English and Persian. On the account page, role appears in the same icon row as name and email. Admin and owner see the admin link in both locations. On the account page, the gradient admin link with dashboard icon comes before the error-colored sign-out button. The account summary uses `modal` and `modal-box`; the gradient “Edit” button with pencil sits beside sign-out and opens the Edit profile tab.

### Shared modal close button

All header, product-introduction, and mobile-menu dialogs use `components/modal-close-button.tsx`. Shared appearance is `btn btn-circle btn-soft btn-error`, with a 32 px button and an 18 px X at `strokeWidth=1.7`. Accessible name is a required prop translated at the call site; there is no separate default label. Placement can be customized with `className`; closing uses native `form method=dialog`.

### Account form

`AccountPanel` shows sign-in, registration, and signed-in status on the account page. Fields and buttons use standard daisyUI classes and Tailwind layout. Labels and success/error messages come from Persian/English catalogs; email and password are LTR, while text and layout follow the UI locale. Pending state uses `aria-busy` and disables fields; messages use status or alert. Registration passwords are 8–128 characters. Fields are 36 px high, input text is 14 px, and placeholder text is 12 px. Name, email, and lock icons sit at the logical start and take the field's error/warning color. Password visibility control is circular; primary form buttons size to content.

### Final header and color review — 2026-11-05

`npm run check` and `npm run build` succeeded; 22 existing tests, including secure custom-color recovery and brand contrast, passed. Production-browser review covered modal search and Persian submission, final light/dark colors, selecting custom color and persistence after reload, preview-card matching, resetting all four colors, mobile layout, rounded swatches, and the shared button in theme and product-introduction modals. Lint and build also succeeded after the final visual change. This does not replace physical-phone testing, Firefox testing, or a comprehensive accessibility evaluation.

### Asset cleanup

Experimental previews in `md/assets/logo-palettes` (SVG, PNG, and JSON) and duplicate `public/logo-mark.svg` were removed. `assets:generate` now creates only the used logo and favicon assets for three palettes; internal IDs and brand geometry are preserved.

## English version

The `/en` version uses LTR layout and system Arial. Heading and body align to the text start; arrow direction and button motion follow the locale. The hero studio background and lighting are mirrored in English to keep text over the quiet part of the image; product images are not mirrored. Colors and standard daisyUI classes are shared across locales.

The header locale control uses a local SVG flag inside a 24 px circular icon and a 32 px circular button: Iran's flag in English and the UK flag in Persian indicate the destination. The link's accessible name identifies the destination locale; flag rendering does not depend on emoji support.

Locale changes use WAAPI and the FLIP pattern: positions of animated sections are captured before change and moved to their new positions with transforms over 620 ms after locale commit and direction update; easing is `cubic-bezier(0.77, 0, 0.175, 1)`. The header on all pages and sections marked `data-locale-motion` on internal pages use this motion. For text and product to cross on desktop, the text path passes slightly higher and product path lower. The body has no fade; theme and selected product remain unchanged. Reduced-motion and keyboard activation change directly. Letter reveals are paused during locale movement to avoid overlapping animations. Normal product transition direction still follows RTL/LTR.

### Light/dark transition

Manual light/dark changes, palette selection, and custom-color updates all transition over 300 ms with `cubic-bezier(0.7, 0.5, 0.8, 0.5)`. The photo-free avatar gradient uses the same changing colors and has no separate instant color path. Standard daisyUI colors are registered with `@property` as `color` and transition only on the root; colors move continuously in the UI, gradients, text, and logo. No fixed image or View Transition snapshot exists, so product motion and locale FLIP stay live at the same time. A rapid mode change redirects the CSS transition from its current intermediate color to the new target. Reduced-motion changes directly, and initial theme restoration does not animate. Property registration supports transition behavior only; values and brand colors remain in `brand-themes.css`.

## Shared backgrounds

The Canvas particle wave and SVG circuit texture are part of the storefront's shared visual identity. Use both on other pages and sections to keep the experience cohesive.

- For an interactive animated background, use the shared [Canvas particle wave](../components/particle-terrain.tsx).
- For a static background on forms, cards, and glass panels, use the [circuit texture](../components/circuit-backdrop.tsx) with the same [SVG asset](../public/circuit-traces.svg).

Place the wave and texture behind content, and tune their intensity so controls and text remain readable. The wave is static under reduced-motion.

## Account page

The “Forgot password” link on sign-in opens the email-request modal. The email link opens the set-new-password page in the request locale.

The Edit profile tab canvas shows a pending state while saving, an error state for validation/save failures, then a success state in the account summary after saving. The password-change modal heading uses the shared Title.

On the Edit profile tab, a centered gradient “Change password” button below a divider opens the modal. Each time it opens, its three fields and save button appear with the sign-in form's staggered animation. Each field has its own show/hide control. Closing clears form values and errors. Validation errors appear beside their field while typing. After successful save, the sign-in form shows the password-change message.

In profile editing, Zod rejects an empty or whitespace-only name and displays the error beside that field. Email is read-only and dimmed for all accounts, with a not-allowed cursor on hover.

After sign-in, the Account and Edit profile tabs use the same crop, transition, and tab surfaces as sign-in and registration. The first tab shows the account summary; the second opens name/email fields. Save uses `btn-success`; cancel uses `btn-soft btn-error`. Successful save returns to Account and shows refreshed data with a status message. Cancel discards the draft.

Account subtitle and heading use the home-page shared effect. On initial load, the first row starts moving 440 ms after form readiness. After each tab change, row entrance restarts after the frame's 270 ms transition. Each row moves up 14 px over 460 ms and is revealed from behind the clipped edge. Rows stagger by 160 ms. Button motion starts 260 ms after the final row begins. Under reduced-motion, the form appears without animation.

Sign-in and registration forms share a minimum height of 33.5 rem below the `sm` breakpoint and 36.5 rem from `sm` upward. Required account fields have a theme-primary asterisk beside their labels. Confirm password has a separate visibility control, and a mismatch appears beneath that field while typing. Each form's content is vertically centered. When tabs change, the diagonal edge, corners, and side spacing transition over 270 ms. The frame can grow if content needs more room. Rapid tab changes continue the height and diagonal motion from the current state. Theme gradient spans the shared frame to its border, and translucent tabs reveal the dots behind them. `CircuitBackdrop` shows soft fixed diagonal tracks and ring nodes from the right side of the form box and tabs. A translucent glass layer covers the folder box; circuit texture sits over glass and behind content. Active tab and its form use white in light mode and black in dark mode. The active tab, diagonal edge, and form use translucent color over the frame glass. A 3 px blur is applied to active tab and form panel; opacity is 30% in light and 45% in dark. The folder frame has no border or shadow. Its outer corners and Canvas match the header menu: 20 px through 1023 px and 24 px above. Account headings and primary buttons use shared Title and GradientButton. Sign-in, registration, and sign-out buttons each have a matching icon and normally sit 28, 28, and 24 px from the content above, respectively. The registration icon points upward in both locales.

`ParticleTerrain` is a transparent Canvas in a shared frame behind both account sections. Perspective dots are white in dark mode and black in light mode, continuing beneath the form and tabs. Distant wave rows reach both upper canvas corners. Desktop's visual area shows the store mark or a status icon depending on form state. Mouse and touch raise the wave at the interaction point. The wave moves gently while visible and pauses offscreen or on an inactive tab. Reduced-motion displays a static wave and changes tab shape/frame height immediately.

Each status icon and dotted word is centered on one vertical axis in the visual area. Error, warning, and success icons use a circular badge with a soft daisyUI background. Error shows an X and dotted “Error” label; canvas dots use the theme `error` color. If a field is invalid, after 400 ms without typing or immediately on blur, a circled exclamation and dotted “Warning” label appear; dots use the theme warning color. After successful registration or when viewing the account page with a session, a checkmark and dotted “Success” label appear; dots use `success`. As the logo fades and canvas changes color, some canvas dots detach from the wave over 1,000 ms to form letters. Nearby dots arrive at scattered empty positions with slight delays and curved paths; the wave stays still behind the letters. On status change, dots move from their current position to the new shape or back to the wave. Mobile keeps the status area below the form fixed. Sign-in and account cards share the same minimum height. User name uses normal weight. Name/email icons are 16 px and primary-colored. Email remains LTR and aligns right in Persian and left in English. While checking session or submitting, a daisyUI spinner replaces visible wait text while accessible status text remains. Under reduced-motion, transitions are immediate and the spinner is static.

Warning and warning-text colors for light `TechLight` are defined with daisyUI semantic tokens in `styles/brand-themes.css`. In account forms, warning appears beside a field and clears immediately when input becomes valid. Submitting invalid input shows the message and a red field border.

### Backend data loading

Use shared `AccountSkeleton` while reading account session and `AdminUsersLoading` for the user list. The header account icon also shows a circular skeleton while checking session. Skeletons use standard daisyUI classes, semantic theme colors, page direction, translated screen-reader text, and `aria-busy`; they stop moving under reduced-motion.

The users list has a route-loading and Suspense fallback. The boundary key uses search params so filter, sort, and page changes also show loading. Previous data remains during background session refresh. Form submission and save/delete actions use pending states and disabled buttons; skeletons are for data reads. Current home-page products are static and do not have backend-request skeletons.

Account summary skeleton preserves the final content order and spacing: 64/96 px avatar beside a fixed heading, name/email/role rows, and 40 px buttons. Tab positions remain while reading the initial session; tabs are disabled until data is ready. In preview mode, a real photo is also replaced by a placeholder. Shared minimum frame height prevents overall page-height changes; long text or transition from unknown state to guest form can still change internal layout.

The users table skeleton comes from `AdminUsers` and uses the same table, headers, column widths, filters, and pagination; there is no parallel frame or table. Only cell content is replaced: 40 px avatar, name/email, role/status badges, date, and 32 px buttons. Row padding and pinned/compact mobile-column behavior are shared. The dev switch preserves row count, name/email line count, pagination, and scroll position. To preserve multiline height, existing text remains invisible beneath the placeholder and outside the accessibility tree. Filters, sorting, and pagination are inert while loading.

On initial loading, before result and total are known, show at most five temporary rows (one when `pageSize=1`); replace them with the actual count when it arrives. Initial row and page counts are estimates and do not guarantee zero layout shift when the result count changes. Internal fallback filters and sort use the same valid route parameters; the management column follows the session role.

### Homepage publishing controls

Slider, Latest categories, Latest products, Best sellers and Category spotlight share `PublicationFrame`. A soft badge beside the title shows unsaved changes, draft or published status. Preview uses soft primary, Save uses soft success and Publish uses `GradientButton` with `BsRocketTakeoff`.

Latest products uses a single primary panel with the same gradient header, circular image, mode switch and numbered product rows as Best sellers. The panel and its loading skeleton use half the content width at `lg` and above, aligned to the inline start. They use the full width on smaller screens. Automatic mode offers four radio buttons for 3, 6, 9 or 12 products and shows the selected number of newest active products in two columns at `2xl` and one column below it. Manual mode uses a searchable selector and a single list with drag and keyboard reordering.

Homepage categories shares the Latest products editor, including the half-width desktop panel, numbered rows, manual search and drag or keyboard reordering. Category photos are circular. Automatic mode follows localized name order and offers an additional All option.

### Slider editor

The library displays the number of sliders in an accent badge and shows their saved images in order. Each slider card fills the available width. The slider name, centered thumbnail strip and edit action share one row. Loading and the development skeleton switch use the same grid. The slide form uses a header Save button linked by form ID. Under the slider selector in the homepage builder, radio buttons choose how many saved slides to show for this placement.

Use `اسلایدر` in Persian and `Slider` in English. A soft accent **New slide** button sits beside **Save** with a disk icon. The detail editor automatically displays up to six slides in saved order. The slider has no manual or automatic mode switch.

- One card is centered. Multiple cards stack on phones, use two columns from `md` and up to three from `xl`. Six cards form two rows of three on wide screens. The skeleton follows the same grid.
- Radio labels, gradient headers and soft Edit buttons repeat secondary, primary and accent in slot order. Each card includes a numbered header, circular thumbnail and searchable slide picker. Selecting a slide already in use swaps the two positions.
- Filled cards show the full image without cropping, localized title and summary. Place a soft error **Delete** button beside **Edit**. Empty slots show a prompt to choose or create a slide.

See [Architecture](ARCHITECTURE.md) for the draft lifecycle and [Development](DEVELOPMENT.md#slider-checks) for verification.

### Best sellers editor

The route skeleton reserves the status badge, three actions and both layout cards with five and ten temporary rows. Skeleton preview uses the loaded counts and modes. The storefront skeleton shares the featured positions with the product grid and reserves space for the vertical actions.

The two layout cards use the category spotlight panel style. They sit side by side from `md` and stack on smaller screens. Each header contains a layout radio. Animate both panels on entry. Switching layouts updates the checked indicator and enabled fields immediately. Keep both cards stationary and suppress the daisyUI radio animation. Featured uses secondary and Zigzag uses primary. Only the selected card enables editing.

Automatic mode shows a read-only list with product images, localized names and positions in storefront order. At `2xl` and above, only the automatic Zigzag list uses two columns of five rows. All other editor lists stay in one column. Manual mode supports product search, removal and reordering by grip or arrow keys.

### Category spotlight

The first, second and third panels use secondary, primary and accent for their mode selection, count radios and position badges. The overall count options follow the same sequence. It shows one to three panels on wider screens and stacks them on phones. Each header uses the selected category image. Automatic mode previews the newest active products up to each panel’s selected limit. In manual mode, remove a row to search for its replacement. Drag a grip or use the arrow keys to reorder products. The header offers Preview, Save and Publish for all visible panels together.

After readings, adjacent spotlights have 16px spacing (24px on desktop). All spotlights use side posters with circular images. The first and third posters sit at the inline start and the second at the inline end. On smaller screens each poster stacks above its cards. Both use a soft accent badge and the shared gradient button.

### Homepage builder

Content management opens a localized module list on the leading side and a scaled storefront viewport on the other side. The panels stack on narrower screens. Desktop, tablet and phone use 1440, 768 and 390 CSS pixels. Drag the module header or press Alt + Up/Down on its title to reorder. Visibility, duplication and removal are available in each row. Clicking a preview section opens its settings. The editor uses the shared Title, semantic theme colors and the existing storefront skeleton and motion components.
