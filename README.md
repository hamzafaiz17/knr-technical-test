# KNR — Shopify Product Page (Figma-to-Theme Implementation)

A production-grade Shopify product page built from a Figma design, featuring a custom `product.knr-product` template with 13 purpose-built sections, metafield-driven dynamic content, and pixel-perfect responsive styling.

---

## Live Preview

| Resource | URL / Credentials |
|----------|-------------------|
| **Product Page** | `https://knr-technical-test.myshopify.com/products/serum-precieux-regenerant` |
| **Store Password** | `KNRDEV` |
| **GitHub Repository** | `https://github.com/hamzafaiz17/knr-technical-test.git` |

---

## Project Overview

- **What was built:** A fully custom Shopify product page template (`product.knr-product`) and supporting homepage sections, designed to match a provided Figma composition with high fidelity.
- **Design source:** Figma mockup (skincare/beauty product page).
- **Shopify approach:** Custom architecture built on top of the Horizon v4.1.0 foundation — no off-the-shelf theme customisation. All KNR-specific sections are prefixed `knr-` for clear separation.
- **Dynamic content:** Product data flows entirely from Shopify's native objects (`product`, `product.metafields`, `product.tags`, `collection`, `blog`, `shop`, `routes`). No hardcoded product information.
- **Mobile-first:** All sections implement responsive breakpoints at 480px, 768px, 1024px, and 990px, with mobile-specific layouts, accordions, sliders, and navigation.
- **Pixel-perfect:** Typography scales, spacing, colours, and layout proportions are configurable at the section level via Theme Editor settings, allowing pixel-level control without code changes.

---

## Technical Stack

| Technology | Usage |
|------------|-------|
| **Shopify Liquid** | Template rendering, section/snippet architecture, dynamic object references, metafield access, theme settings |
| **JavaScript (Vanilla ES5/ES6)** | All interactive behaviour — variant switching, gallery lightbox, before/after slider, FAQ accordion, tab accordion, product sliders, AJAX cart, announcement carousel, parallax effects |
| **CSS/SCSS (Custom Properties)** | Scoped component styles via CSS custom properties, responsive breakpoints, BEM-like naming, `prefers-reduced-motion` support |
| **Shopify CLI** | Local development, theme watch, deployment and publishing |
| **GitHub** | Version control, source management |
| **Shopify Theme Architecture** | JSON templates, section schema, snippet modularisation, metafields, Section Rendering API, asset pipeline |

**Why vanilla JavaScript?** No framework dependency keeps the theme lightweight, reduces build complexity, and aligns with Shopify's philosophy of minimal client-side overhead. All interactions use native DOM APIs and event delegation.

**Why CSS custom properties?** Enables section-level theming entirely through the Theme Editor — merchants can adjust colours, typography, spacing, and layout without touching code. Each section outputs scoped `--var` values from its `{% style %}` block.

---

## Shopify Architecture

```
knr-technical-test/
├── assets/
│   ├── knr-style.css          # All KNR section styles (4363 lines)
│   ├── knr-script.js          # All KNR JavaScript (1329 lines)
│   ├── knr-cart.css           # Cart drawer styles
│   ├── knr-cart.js            # Cart drawer JavaScript
│   ├── base.css               # Horizon base styles
│   ├── theme.js               # Horizon JS modules
│   └── *.svg                  # Icon assets
├── blocks/                    # Block definition files
├── config/
│   ├── settings_schema.json   # Theme settings (58K+)
│   └── settings_data.json     # Current store configuration
├── layout/
│   ├── theme.liquid           # Main layout — Inter font, assets, header/footer
│   └── password.liquid        # Password page layout
├── locales/                   # 51 translation files
├── sections/
│   ├── knr-header.liquid           # Custom header with mega-menu + search
│   ├── knr-footer.liquid           # Custom footer with 3 menus + social
│   ├── knr-product-gallery.liquid  # Product image gallery + lightbox
│   ├── knr-product-sidebar.liquid  # Product info, variants, upsell, tabs
│   ├── knr-product-reviews.liquid  # Full review system from metafields
│   ├── knr-before-after.liquid     # Before/after image comparison slider
│   ├── knr-cart-drawer.liquid      # Cart drawer section with progress bar, samples, gift
│   ├── knr-faq.liquid              # FAQ accordion from metafields
│   ├── knr-how-to-use.liquid       # Steps section with grid/slider
│   ├── knr-latest-news.liquid      # Blog posts with tag filtering
│   ├── knr-newsletter.liquid       # Email signup with trust badge
│   ├── knr-promo.liquid            # Promo banner with product card
│   ├── knr-reinsurance.liquid      # Trust badges with grid/slider
│   ├── knr-testimonial-slider.liquid # Review carousel
│   └── ... (42 Horizon sections)
├── snippets/
│   ├── scripts.liquid         # JS module import map
│   ├── stylesheets.liquid     # CSS preloads
│   ├── fonts.liquid           # Font preloads
│   ├── color-palette.liquid   # Dynamic colour system
│   ├── product-card.liquid    # Reusable product card
│   ├── knr-review-card.liquid # Review display card
│   ├── knr-cart-drawer-render.liquid  # Cart drawer wrapper
│   ├── knr-cart-drawer-progress.liquid # Free shipping progress bar
│   ├── knr-sample-drawer.liquid       # Sample selection drawer
│   ├── knr-cart-item.liquid           # Cart line item render
│   ├── knr-icon-gift.liquid           # Gift icon SVG
│   ├── knr-icon-sample.liquid         # Sample icon SVG
│   ├── knr-icon-shipping.liquid       # Shipping icon SVG
│   ├── icon-facebook.liquid   # Social icon SVGs
│   ├── icon-instagram.liquid
│   ├── icon-tiktok.liquid
│   ├── icon-linkedin.liquid
│   └── ... (128 snippets)
├── templates/
│   ├── product.knr-product.json   # Custom product template (10 sections)
│   ├── product.json               # Standard product template
│   ├── index.json                 # Homepage
│   ├── collection.json            # Collection listing
│   ├── blog.json                  # Blog listing
│   ├── article.json               # Article page
│   ├── cart.json                  # Cart page
│   ├── page.json                  # Standard page
│   ├── page.contact.json          # Contact page
│   ├── search.json                # Search results
│   ├── list-collections.json      # Collections list
│   ├── 404.json                   # 404 page
│   ├── gift_card.liquid           # Gift card
│   └── password.json              # Password page
└── README.md
```

**Best practices followed:**
- JSON templates for all content pages (no hardcoded Liquid templates except `gift_card.liquid`)
- Section schema with `presets` for discoverability in the Theme Editor
- Scoped `{% style %}` blocks per section using generated `#shopify-section-{{ section.id }}` selectors
- `{%- liquid -%}` tag for performant Liquid assignment
- Lazy loading (`loading="lazy"`) on non-critical images
- Deferred JavaScript with `defer` attribute and `DOMContentLoaded` wrapping
- Inline `{%- liquid -%}` assignment comments for readability
- Metafield access pattern with `.value` fallback for compatibility
- `aria-*` attributes on interactive elements

---

## Custom Product Template

**Template name:** `product.knr-product`

A dedicated template was created because the Figma design required a fundamentally different layout from Shopify's default product page:

- **Left column:** Custom gallery (featured image + grid thumbnails + mobile slider + lightbox) via `knr-product-gallery`
- **Right column:** Full product sidebar — breadcrumb, pricing, variant selection, AJAX add-to-cart, announcement carousel, accordion tabs (from metafields), tag-based upsell carousel — via `knr-product-sidebar`
- **Below fold:** Promo banner, how-to-use steps, before/after comparison, testimonial slider, FAQ accordion, reviews system, latest news, newsletter

**Section order in the template:**

```json
{
  "order": [
    "knr_product_gallery",
    "knr_sidebar",
    "knr_promo",
    "knr_how_to_use",
    "knr_before_after",
    "knr_testimonial_slider_ACUrTK",
    "knr_faq",
    "knr_product_reviews_34dNH3",
    "knr_latest_news",
    "knr_newsletter_eK9p4U"
  ]
}
```

**Data flow:** Each section receives the `product` object from the template context. Sections access `product.metafields.custom.*` for dynamic content, `product.variants` for pricing/variant data, `product.images` for the gallery, and `product.tags` for benefits/upsell matching. The sidebar computes review averages and tag-based upsell items entirely in Liquid.

---

## Dynamic Data Implementation

| Feature | Shopify Object Used | Dynamic |
|---------|--------------------|---------|
| **Product Title** | `{{ product.title }}` | Yes |
| **Product Description** | `{{ product.description }}` | Yes |
| **Product Images** | `{% for image in product.images %}` | Yes (up to 10) |
| **Product Variants** | `{% for variant in product.variants %}` | Yes |
| **Product Price** | `{{ product.price | money }}` | Yes |
| **Compare-at Price** | `{{ product.compare_at_price | money }}` | Yes |
| **Breadcrumb** | `{{ collection.title }}`, `{{ routes.root_url }}` | Yes |
| **Cart Badge** | `cart.item_count` via AJAX | Yes |
| **FAQ Content** | `product.metafields.custom.faqs.value` | Yes |
| **Latest News** | `{% for article in blogs[blog_handle].articles %}` | Yes |
| **Before / After** | `product.metafields.custom.before_and_after_images.value` | Yes |
| **How To Use** | `product.metafields.custom.how_to_use.value` | Yes |

**Implementation details:**

- **Product Title & Description:** Direct Liquid output in the sidebar section (`knr-product-sidebar.liquid`). The first accordion tab falls back to `product.description` if no metafield content exists.
- **Product Images:** `knr-product-gallery` iterates `product.images` (limited to 10). Images are output at two resolutions — `800x` for the gallery grid and `master` for the featured image. The lightbox consumes a JSON array of `2000w` images built via Liquid capture.
- **Variants:** `knr-product-sidebar` renders up to 5 variant buttons from `product.variants`. Each button carries `data-variant-id`, `data-price`, `data-compare-price`, `data-image`, and `data-image-index` attributes. JavaScript handles selection toggling, price/compare-at updates, and gallery image switching.
- **Dynamic Pricing:** Both `product.price` and `product.compare_at_price` are rendered inline. JavaScript updates displayed prices on variant selection. The compare-at price element is hidden via `style="display:none"` when no sale applies.
- **Cart Badge:** Updated via the `dispatchCartUpdate()` function after every AJAX add-to-cart call. The function fetches `/cart.js`, dispatches a `cart:updated` custom event, and updates the badge element.
- **FAQs:** Read from `product.metafields.custom.faqs.value` (a metafield list). The section iterates each FAQ item, rendering question/answer pairs in an accordion. Supports `single_open` mode and `open_first_item`.
- **Latest News:** The `knr-latest-news` section accepts a `blog_handle` setting and queries `blogs[blog_handle].articles` for the configured number of posts. Posts render with title, excerpt, tags, and date in a responsive grid or slider.
- **Before/After:** Reads from `product.metafields.custom.before_and_after_images.value` — expects a metaobject with `before` and `after` image fields. The comparison slider is a pure CSS/JS implementation using `clip-path` and pointer events.
- **How To Use:** Reads from `product.metafields.custom.how_to_use.value` (list of metaobjects with image, step number, title, description). Renders as either a CSS grid or an infinite-loop slider on mobile.

---

## Custom Sections

### 1. knr-header

**Purpose:** Full-featured site header with configurable top bar, logo, mega-menu navigation, search overlay, account link, cart icon with badge, and mobile slide-out drawer. Supports transparent mode for hero overlays.

**Dynamic Data Sources:** `linklists[menu].links` for navigation, `shop.name` / `section.settings.logo` for branding, `cart.item_count` for badge.

**Styling Approach:** CSS custom properties driven by section settings — top bar height, header height, menu font sizes/weights, dropdown styling, icon size, mobile menu typography, cart badge colours. All transitions use a configurable `--knr-transition-speed`.

**Mobile Behavior:** Navigation collapses behind a hamburger menu. The mobile drawer opens as a fixed overlay (85% width, max 380px) with slide-in animation. Submenus use accordion toggles. Account icon is hidden on mobile.

**Notes:** Header height is measured inline via a self-executing script in `theme.liquid` to prevent layout shift. Transparent header offset is computed and exposed as CSS custom properties (`--header-height`, `--header-group-height`, `--transparent-header-offset-boolean`).

---

### 2. knr-footer

**Purpose:** Multi-column footer with brand description, 3 configurable menu columns, certification badge, logo section (text or image), country/language selectors, social links, and copyright.

**Dynamic Data Sources:** 3 `linklists` for menu columns, `section.settings` for text content, social URLs, country/language options.

**Styling Approach:** Grid layout (4 columns desktop → 2 columns tablet → 1 column mobile). Bottom bar uses 3-column grid (selectors, copyright, social). All colours, typography, and spacing configurable via section settings. Mobile accordion for collapsible columns.

**Mobile Behavior:** Footer columns become accordion panels on mobile (< 768px). Headers become clickable toggles with rotating chevron icons. Link wrappers animate `max-height` for smooth expand/collapse. Bottom bar stacks vertically.

**Notes:** Social icons are rendered via dedicated `icon-facebook`, `icon-instagram`, `icon-tiktok`, and `icon-linkedin` snippets.

---

### 3. knr-product-gallery

**Purpose:** Product image gallery with featured image, grid thumbnails (up to 9 additional images), mobile touch slider with progress bar, and full-screen lightbox with keyboard navigation.

**Dynamic Data Sources:** `product.featured_image`, `product.images` (limited to 10), `product.tags` (shown as benefit badges on mobile).

**Styling Approach:** Featured image renders at full width. Gallery grid uses CSS grid with configurable gap, height, and image fit. Mobile slider uses `translateX` animation with a progress bar. Lightbox is fixed-position overlay with animated slide transitions.

**Mobile Behavior:** Gallery switches to a touch-enabled slider at < 768px. Benefit tags (from `product.tags`) overlay the slider. Arrow buttons and progress bar are shown. On desktop, a featured image plus grid layout is used, with `data-knr-lightbox-trigger` on each image.

**Notes:** Lightbox supports drag/swipe to navigate, keyboard arrows, Escape to close, and click-outside-to-close. Image counter displays "N / M". The lightbox reads from a JSON array rendered inline via Liquid capture.

---

### 4. knr-product-sidebar

**Purpose:** Complete product information sidebar — breadcrumb, benefit tags, product title, star rating, description, variant selector, dynamic pricing, AJAX add-to-cart, announcement slider, accordion tabs (from metafields), and tag-based upsell carousel.

**Dynamic Data Sources:** `product.title`, `product.description`, `product.variants`, `product.price`, `product.compare_at_price`, `product.metafields.custom.tabs_data`, `product.metafields.custom.reviews`, `product.tags` (for upsell matching), `collection` (for breadcrumb), `routes.cart_add_url`.

**Styling Approach:** All typography and sizing configurable via section settings (product name size/line-height, description size, variant button size, price size, review star size, upsell image dimensions). Announcement slider has configurable font size, colour, line height, letter spacing, and dot styling.

**Mobile Behavior:** Stacks below the gallery on mobile. Announcement slider operates as a touch-enabled carousel with autoplay. Accordion tabs use `aria-expanded` and `hidden` attribute toggling with single-open mode.

**Notes:** The upsell system iterates `collections.all.products` (paginated at 250), matches products sharing tags with the current product, and displays up to 4 results in a horizontal scrollable grid. Review data is computed in Liquid — total reviews, average rating, and star rendering. Add-to-cart uses `fetch('/cart/add.js')` and dispatches `cart:updated` events with a toast notification.

---

### 5. knr-product-reviews

**Purpose:** Full customer reviews section with average rating display, star distribution bars, paginated review cards, and a review submission form.

**Dynamic Data Sources:** `product.metafields.custom.reviews.value` — expects an array of metafield references with `rating`, `author`, `date`, `body`, `verified`, `usage_note` fields.

**Styling Approach:** Configurable font sizes for all elements (filter, card date, author, body, average rating), bar height/border-radius, badge border-radius/width. Responsive single-column layout with centered heading.

**Mobile Behavior:** Full-width layout with stacked elements. Review cards display avatar placeholder, author, date, star rating, verified badge, usage note, and review body. Pagination controls show "Previous" / "Next".

**Notes:** Computes average rating and per-star distribution percentages in Liquid. Pagination is client-side (3 reviews per page by default). Includes "Write a review" and "Ask a question" link settings.

---

### 6. knr-before-after

**Purpose:** Interactive before/after image comparison slider. Displays two images (before and after) with a draggable handle dividing them.

**Dynamic Data Sources:** `product.metafields.custom.before_and_after_images.value` — a metaobject with `before` and `after` image fields.

**Styling Approach:** CSS custom properties control title, description, label, divider, handle colours and sizes. The comparison uses `clip-path: inset(0 calc(100% - var(--pos)) 0 0)` on the "before" image. Handle is a circular element with grab cursor.

**Mobile Behavior:** All dimensions scale proportionally (title at 60%, labels at 70%, handle at 76%). Padding reduces from 80px desktop to 24px mobile.

**Notes:** JavaScript handles mouse, touch, and keyboard events. Supports ArrowLeft/ArrowRight, Home (0%), End (100%). Implemented `preventDefault` on touch events to prevent scrolling while dragging. `data-knr-animate` triggers IntersectionObserver-based fade-in on the header.

---

### 7. knr-faq

**Purpose:** Accordion-style FAQ section driven entirely by product metafields. Supports search/filtering, single-open mode, and configurable open-first-item.

**Dynamic Data Sources:** `product.metafields.custom.faqs.value` — a list of metaobjects with `question` and `answer` fields.

**Styling Approach:** Full typography control via CSS custom properties (title size/weight, question size/weight, answer size/line-height). Configurable border style, width, item spacing, max-width, content alignment, animation duration. All colours separately configurable.

**Mobile Behavior:** Padding reduces progressively (120px → 80px → 60px). Title sizes scale down (40px → 32px → 26px). Question text scales proportionally.

**Notes:** JavaScript implements max-height animation with configurable duration. `aria-expanded` toggles on question buttons. `prefers-reduced-motion` media query disables animations. Shopify section load events are handled for Theme Editor compatibility.

---

### 8. knr-how-to-use

**Purpose:** Steps/instructions section for product usage. Displays steps in a CSS grid (1–4 columns) with optional mobile slider mode.

**Dynamic Data Sources:** `product.metafields.custom.how_to_use.value` — list of metaobjects with `step_image`, `step_number`, `step_title`, `step_description`.

**Styling Approach:** Grid layout with configurable columns, gap, and card max-width. Step cards contain a square-aspect-ratio image wrapper, step number (uppercase), title, and description. Hover zoom effect on images. Full typography configuration.

**Mobile Behavior:** When `enable_slider` is active, the grid is replaced by an infinite-loop touch slider with pagination dots. Drag/swipe with resistance at boundaries. Keyboard navigation (arrows). Smooth 0.5s cubic-bezier transitions.

**Notes:** The slider clones first/last slides for seamless infinite looping. Transitionend event resets position when reaching cloned slides. Resize handler reposition without animation.

---

### 9. knr-latest-news

**Purpose:** Blog posts display with tag filtering, grid/slider layout, pagination, and autoplay support.

**Dynamic Data Sources:** `blogs[blog_handle].articles` — configurable blog handle and post count.

**Styling Approach:** Grid layout with configurable columns (1–4), card gap, section border radius. Post cards show featured image, tags, title, excerpt, and date. Full typography controls. Configurable pagination dot sizing.

**Mobile Behavior:** Switches to a slider on smaller screens (infinite loop with drag support). Autoplay pauses on hover and uses IntersectionObserver to stop when out of view. Pagination dots update with `aria-selected`.

**Notes:** Autoplay stops on user interaction and resumes after inactivity. Debounced resize handler. Empty state message configurable.

---

### 10. knr-newsletter

**Purpose:** Email newsletter signup with optional image, inline form, and trust badge.

**Dynamic Data Sources:** None (static content via settings). Form submits to Shopify's default newsletter endpoint.

**Styling Approach:** Configurable colours for all elements (background, heading, input, button, trust badge, border). Inline form layout (horizontal on desktop, stacked on mobile). Optional section image with configurable max height. Full typography controls.

**Mobile Behavior:** Form field and button stack vertically (flex-direction: column). Trust badge switches to column layout with centered text. Padding reduces for mobile.

**Notes:** Client-side success/error handling with visual feedback. Button text changes on success. `focus-visible` outline for keyboard accessibility. Visually hidden label for screen readers. Disabled during form submission with `aria-busy`.

---

### 11. knr-promo

**Purpose:** Full-width promotional banner with background image, overlay gradient, and an overlay product card with variant selection and AJAX add-to-cart.

**Dynamic Data Sources:** `section.settings.selected_product` (or falls back to first collection product), `product.variants` for variant selection.

**Styling Approach:** Configurable desktop/mobile height, overlay colour, text colour, card styling (background, border, product name, price, button), and typography. Background image supports fit and position options. Parallax scroll effect when animation enabled.

**Mobile Behavior:** Reduces height from 820px to 400px. Card visibility togglable. Product card overlays the background image with responsive positioning.

**Notes:** JavaScript handles variant selection (toggles `is-selected` class, updates hidden input and price display), AJAX add-to-cart with loading/error/success states, cart update dispatch, and scroll-based parallax on the background image.

---

### 12. knr-reinsurance

**Purpose:** Trust/reassurance badges section with configurable icons, titles, and descriptions. Displays as a grid on desktop and optionally as a slider on mobile/tablet.

**Dynamic Data Sources:** `section.blocks` — each block is a custom item with icon, title, description.

**Styling Approach:** Flexbox grid with configurable columns (desktop/tablet/mobile), gap, padding, alignment. Custom CSS properties control all typography and colour. Grid uses `flex: 1` with `min-width` for responsive wrapping.

**Mobile Behavior:** At < 1024px, items switch to a slider if `enable_slider` is on. The slider uses flexbox with `translateX` transitions. Pagination dots are rectangular with configurable colours. Arrow buttons appear on hover.

**Notes:** Grid and slider are mutually exclusive via `data-knr-slider-active` attribute. The slider uses `aria-label` on dot buttons.

---

### 13. knr-testimonial-slider

**Purpose:** Customer testimonial carousel featuring reviews from product metafields. Displays star rating, quote, author, and optional usage note.

**Dynamic Data Sources:** `product.metafields.custom.reviews.value` — filters to create a featured/slider subset.

**Styling Approach:** Scoped styles via `knr-testimonial-slider--{{ section_id }}` class prefix. Centered layout with max-width 900px. Configurable background, text, and star colours. Quote text uses configurable desktop/mobile font sizes.

**Mobile Behavior:** Single-slide-per-view carousel with `translateX` transitions. Pagination dots with configurable active/inactive styling. Autoplay with configurable speed and pause-on-interaction.

**Notes:** Each slide renders star rating, quote text, author name, and optional usage note.

---

## Styling Strategy

### CSS Architecture
All custom KNR styles live in a single `knr-style.css` file (4363 lines), organised into clearly delimited section blocks with ASCII header comments:
```css
/* ============================================
   Section: knr-faq
   FAQ / Questions Fréquentes Section
   ============================================ */
```

### Scoped Styling
Every section uses `#shopify-section-{{ section.id }}` scoping to avoid conflicts:
```css
#shopify-section-{{ section.id }} {
  --section-bg: {{ bg_color }};
  --title-color: {{ title_color }};
  ...
}
```
This generates unique selectors per section instance, ensuring complete style isolation in the Theme Editor.

### Naming Conventions
BEM-like pattern: `.knr-{section}__{element}--{modifier}`
- `.knr-faq__question-text`
- `.knr-faq__item.is-open`
- `.knr-header__menu-link--active`

### Typography
- **Primary typeface:** Inter (300, 400, 500, 600, 700 weights)
- **Integration:** Google Fonts via `@import` in `theme.liquid` with `preconnect` hints
- **Scale:** Configurable per section — title sizes range from 24px–48px, body text from 10px–16px, with proportional scaling on mobile (typically 60%–80% of desktop size)

### Responsive Breakpoints
| Breakpoint | Target |
|------------|--------|
| `max-width: 480px` | Small mobile |
| `max-width: 767px` | Mobile |
| `min-width: 768px` and `max-width: 1023px` | Tablet |
| `max-width: 989px` | Header nav collapse |
| `min-width: 990px` | Desktop header |
| `min-width: 1024px` | Desktop grid/layout |

### Inter Font Integration
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```
Font stack throughout: `font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;`

---

## JavaScript Functionality

All custom JavaScript (1329 lines) is served via `knr-script.js`, loaded with `defer` to avoid render blocking.

### Variant Selector
- **Location:** `knr-product-sidebar.liquid` + `knr-script.js:741`
- **Purpose:** Allow users to switch between product variants
- **Implementation:** Buttons with `data-variant-id`, `data-price`, `data-compare-price`, `data-image`, `data-image-index` attributes. Click toggles `is-active` class, updates hidden form input, updates price/compare-at display, switches gallery featured image, and updates mobile slider position.
- **Performance:** Direct DOM manipulation, no framework overhead. Uses `querySelector` caching.

### Gallery Touch Slider
- **Location:** `knr-product-gallery.liquid` + `knr-script.js:920`
- **Purpose:** Mobile product image slider with progress indicator
- **Implementation:** Touch events on `touchstart`/`touchend` with 50px threshold. `translateX` transitions on the track. Progress bar updates width percentage. Arrow buttons for prev/next.
- **Performance:** Debounced resize handler (300ms). Re-initialises on window resize.

### Lightbox
- **Location:** `knr-product-gallery.liquid` + `knr-script.js:1026`
- **Purpose:** Full-screen product image viewer with navigation
- **Implementation:** Parses JSON image array from `data-images` attribute. Opens with `is-open` class and `body.style.overflow = 'hidden'`. Slide transitions using translateX with direction-aware animation. Supports drag/swipe, keyboard (arrows, Escape), prev/next buttons, click-outside-to-close.
- **Performance:** Only loads visible image. Reuses single `<img>` element with src swapping.

### FAQ Accordion
- **Location:** `knr-faq.liquid` + `knr-script.js:98`
- **Purpose:** Expandable FAQ items with single-open mode
- **Implementation:** Max-height animation with CSS transitions. `aria-expanded` toggling. Single-open mode closes other items. Keyboard support (Enter/Space). Configurable animation duration via CSS custom property.
- **Performance:** Uses `requestAnimationFrame`-style timing via configurable duration. `prefers-reduced-motion` disables transitions entirely.

### Sidebar Accordion Tabs
- **Location:** `knr-product-sidebar.liquid` + `knr-script.js:686`
- **Purpose:** Product information tabs (description, benefits, ingredients, skin types)
- **Implementation:** `aria-expanded` attribute toggling with `hidden` attribute on content panels. Single-open mode enforced. Clicking an open tab closes it.
- **Performance:** Lightweight — no animations, pure show/hide.

### Announcement Slider
- **Location:** `knr-product-sidebar.liquid:370` (inline script)
- **Purpose:** Rotating announcement messages in the product sidebar
- **Implementation:** Track with `translateX` transitions. Autoplay with 4s interval. Pauses on hover. Dot navigation. Touch drag support with 25% threshold. Drag resistance at boundaries.
- **Performance:** Autoplay pauses when section is not visible (no IntersectionObserver needed — uses `mouseenter`/`mouseleave`).

### AJAX Add-to-Cart
- **Location:** `knr-script.js:816` (sidebar) + `knr-script.js:381` (promo)
- **Purpose:** Asynchronous add-to-cart with visual feedback
- **Implementation:** `fetch('/cart/add.js')` with FormData. Button states: default → "Adding..." → "Added ✓" → default (2.5s). Error state: "Error" → default (2s). Dispatches `cart:updated` event. Shows custom toast notification with link to cart.
- **Performance:** No page reload. Toast auto-removes after 4s.

### Before/After Slider
- **Location:** `knr-before-after.liquid` + `knr-script.js:1`
- **Purpose:** Interactive image comparison
- **Implementation:** Clamps position between 0–100%. Mouse and touch events. Keyboard: arrows (5% step), Home (0%), End (100%). `clip-path: inset(0 calc(100% - var(--pos)) 0 0)`. Click-to-position support.
- **Performance:** Uses passive event listeners where possible. `touch-action: none` prevents scroll interference.

### How To Use Slider
- **Location:** `knr-script.js:226`
- **Purpose:** Mobile slider for product usage steps
- **Implementation:** Infinite loop with cloned first/last slides. Drag/swipe with resistance at boundaries. Keyboard navigation. Pagination dots. 0.5s cubic-bezier transition. Debounced resize handler.
- **Performance:** No libraries. Manual DOM manipulation.

### Latest News Slider
- **Location:** `knr-script.js:467`
- **Purpose:** Blog post carousel with autoplay
- **Implementation:** Same infinite-loop pattern as How To Use. Autoplay with IntersectionObserver (pauses when out of view). `aria-selected` on pagination dots. Pauses on drag interaction.
- **Performance:** Autoplay uses `setInterval` cleared on pause/destroy. Observer threshold at 30%.

### Upsell Carousel Scroll
- **Location:** `knr-script.js:875`
- **Purpose:** Horizontal scroll for upsell product grid
- **Implementation:** JavaScript scrollBy with `smooth` behaviour. Arrow visibility toggling based on scroll position (atStart/atEnd). Scroll amount calculated per item width + gap.
- **Performance:** Uses native `scrollBy` — browser handles compositing.

### Mobile Drawer Navigation
- **Location:** `knr-header.liquid` + `knr-style.css:236`
- **Purpose:** Slide-out mobile menu
- **Implementation:** Fixed-position panel with `translateX(-100%)` → `translateX(0)` transition. Overlay click to close. Submenu accordion toggles with rotating chevron.
- **Performance:** CSS transitions only — no JavaScript animation.

### Cart Badge Update
- **Location:** `knr-script.js:784`
- **Purpose:** Real-time cart count display
- **Implementation:** `dispatchCartUpdate()` function fetches `/cart.js`, dispatches `cart:updated` event, and updates `data-knr-cart-count` element text content.
- **Performance:** Single lightweight fetch per cart change. Event-driven architecture allows other components to listen.

---

## Responsive Design

**Strategy:** Mobile-first with progressive enhancement. Base styles target mobile, and `min-width` breakpoints layer in desktop layouts.

**Key adaptations:**

| Component | Mobile (< 768px) | Tablet (768–1023px) | Desktop (≥ 1024px) |
|-----------|-----------------|---------------------|--------------------|
| **Header nav** | Hamburger drawer | Hamburger drawer | Full mega-menu |
| **Product gallery** | Touch slider + progress bar | Touch slider | Featured image + grid |
| **Product layout** | Single column (gallery top, sidebar bottom) | Single column | Two-column grid |
| **Footer** | Accordion columns | 2-column grid | 4-column grid |
| **FAQ** | Compact padding, smaller text | Reduced padding | Full spacing |
| **Before/After** | Scaled handle/labels | Reduced title | Full size |
| **How To Use** | Slider mode | Grid or slider | CSS grid |
| **Latest News** | Slider | Slider | CSS grid |
| **Reinsurance** | Slider | Slider (configurable) | CSS grid |
| **Testimonials** | Single slide | Single slide | Single slide (centered) |

---

## Performance Optimizations

- **Deferred JavaScript:** `knr-script.js` loads with `defer` attribute, ensuring it doesn't block HTML parsing. All DOM-dependent code wraps in `DOMContentLoaded`.
- **Image optimization:** Multiple image sizes served via `img_url` filters (`800x`, `master`, `200x`). Gallery uses `loading="lazy"` on all images except the first featured image (`eager`).
- **Lazy loading:** Gallery thumbnails, upsell images, blog post images, and how-to-use images all use `loading="lazy"`.
- **Reduced DOM complexity:** No jQuery or framework overhead. Vanilla JavaScript with native DOM APIs. Lightbox reuses a single `<img>` element.
- **CSS organization:** Single `knr-style.css` reduces HTTP requests. Scoped styles via `#shopify-section-{{ section.id }}` avoid cascade conflicts.
- **CSS containment:** `overflow: hidden` on slider containers creates new stacking contexts, reducing paint areas.
- **`will-change: transform`:** Applied to How To Use slider track for GPU-accelerated compositing.
- **`touch-action: none`:** Applied to the before/after comparison container to prevent scroll interference during drag.
- **Debounced resize handlers:** All resize listeners use `setTimeout` debouncing (250–300ms) to avoid layout thrashing.
- **Passive event listeners:** Touch events on sliders use `{ passive: true }` where `preventDefault` is not needed.
- **Conditional execution:** JavaScript checks for section presence (`querySelector`) before initialising — no work done for absent sections.

---

## Accessibility Considerations

- **Semantic HTML:**
  - `<nav>` with `aria-label="Breadcrumb"` for breadcrumb navigation
  - `<aside role="complementary" aria-label="Product information">` for the sidebar
  - `<main id="MainContent">` as the primary landmark
  - `<footer>` wrapping the footer group
  - `<section>` elements wrapping each section
- **Alt attributes:** All product images, gallery thumbnails, blog images, and upsell images include descriptive `alt` text (falling back to product title).
- **Keyboard accessibility:**
  - Before/after handle responds to ArrowLeft, ArrowRight, Home, End keys
  - FAQ accordion toggles respond to Enter and Space
  - Lightbox responds to Escape, ArrowLeft, ArrowRight
  - Sliders (news, how-to-use) respond to ArrowLeft, ArrowRight
  - Gallery lightbox trigger is `tabindex="0"` with `role="button"`
  - `focus-visible` outlines on FAQ questions, newsletter button, before/after handle
- **ARIA usage:**
  - `aria-expanded` on FAQ and accordion toggles
  - `aria-pressed` on variant buttons
  - `aria-current="page"` on breadcrumb current item
  - `aria-label` on gallery arrows, lightbox controls, pagination dots, trigger buttons
  - `aria-modal="true"` on lightbox dialog
  - `aria-hidden="true"` on decorative SVG icons
  - `aria-selected` on pagination dots
  - `aria-label` for star ratings (e.g., "4.2 stars out of 5")
- **Form accessibility:**
  - Newsletter form has `<label class="knr-newsletter__visually-hidden">` for screen readers
  - Add-to-cart buttons have descriptive text
  - Form validation errors are displayed inline
- **Skip-to-content:** `{% render 'skip-to-content-link' %}` at the top of `theme.liquid`
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables FAQ accordion transitions and icon rotation
- **Toast notifications:** Custom cart toast with auto-dismiss (4s timeout)

---

## Code Quality & Maintainability

- **Reusable components:** Custom sections are entirely self-contained — each `.liquid` file includes its own schema, styles, markup, and (for sidebar) inline JavaScript. This follows Shopify's modular section architecture.
- **Modular architecture:** Sections are independent and composable. The product template assembles 10 sections like building blocks. Any section can be reordered, disabled, or configured via the Theme Editor.
- **Naming conventions:** All custom components prefixed `knr-` for namespacing. CSS follows `.knr-{block}__{element}--{modifier}`. Data attributes use `data-knr-{feature}` pattern.
- **Separation of concerns:** Styles live in `knr-style.css` (or inline `{% style %}` blocks). JavaScript lives in `knr-script.js`. Liquid handles all data fetching and rendering. No inline event handlers in HTML.
- **Scalability:** The theme supports multiple product templates via the JSON template system. Adding new sections follows the same pattern — create a `.liquid` file in `sections/`, add schema with presets, and reference it in any JSON template.
- **Error handling:** JavaScript includes null checks (`if (!section) return`), try/catch for JSON parsing, fetch error handling with user feedback, and disabled button states during async operations.
- **Shopify Theme Editor compatible:** Key interactive sections (FAQ, sidebar, gallery, lightbox, footer) listen for `shopify:section:load` events for dynamic re-instantiation after editor changes. Section schema uses proper `presets` for discoverability.

---

## Installation & Local Development

### Prerequisites

- Node.js (v18+)
- Shopify CLI
- A Shopify store with development store access

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd knr-technical-test

# Install Shopify CLI if not already installed
npm install -g @shopify/cli @shopify/theme

# Serve the theme locally
shopify theme dev
```

This will:
1. Authenticate with your Shopify store (first run)
2. Serve the theme on `http://127.0.0.1:9292`
3. Watch for file changes and auto-reload

### Required Shopify Configuration

1. **Metafields:** The following product metafields must be defined in your Shopify admin:
   - `custom.tabs_data` (JSON — object with `description`, `bienfaits`, `ingredients_cles`, `adapte_aux_peaux`)
   - `custom.faqs` (list of metaobjects with `question`, `answer`)
   - `custom.reviews` (list of metaobjects with `rating`, `author`, `date`, `body`, `verified`, `usage_note`)
   - `custom.before_and_after_images` (metaobject with `before`, `after` images)
   - `custom.how_to_use` (list of metaobjects with `step_image`, `step_number`, `step_title`, `step_description`)

2. **Navigation:** Create a main menu linklist for the header navigation
3. **Blog:** Create a blog (e.g., "news") for the Latest News section

---

## Deployment

```bash
# Push theme to Shopify (development)
shopify theme push

# Push to a specific theme
shopify theme push --theme <theme-id>

# Push and publish
shopify theme push --publish

# Open theme preview
shopify theme open
```

**Workflow:**
1. Develop locally with `shopify theme dev`
2. Commit changes to Git
3. Push to Shopify with `shopify theme push`
4. Preview and test in a unpublished theme
5. Publish when ready

---

## Project Checklist

- [x] Dedicated Product Template (`product.knr-product`)
- [x] Modular Sections (13 custom KNR sections)
- [x] Dynamic Shopify Data (all content from objects/metafields)
- [x] Variant Selection (button-style with price/image switching)
- [x] Dynamic Pricing (price + compare-at on variant change)
- [x] Dynamic Cart Badge (real-time via AJAX)
- [x] Dynamic FAQs (from product metafields)
- [x] Dynamic Navigation (from Shopify linklists)
- [x] Responsive Design (mobile-first, 4 breakpoints)
- [x] Inter Typography (Google Fonts integration)
- [x] Scoped CSS (section-level custom properties)
- [x] Vanilla JavaScript (no framework dependencies)
- [x] Shopify Best Practices (JSON templates, section schema, SRA)

---

## Challenges & Solutions

### 1. Metafield-Driven Content Architecture

**Challenge:** The Figma design required rich product content (FAQs, tabs, reviews, before/after, how-to-use) that doesn't exist as native Shopify fields.

**Solution:** Leveraged Shopify's metafield and metaobject system to store structured data. Each content type uses a dedicated metafield namespace (`custom.faqs`, `custom.reviews`, etc.) with metaobject definitions for complex data (images + text + metadata). Liquid templates include fallback handling — if metafields are empty, sections display configurable "no content" messages or gracefully hide themselves.

### 2. Tag-Based Upsell Matching

**Challenge:** The design called for a "Complete your ritual" upsell section showing related products. No app or native recommendation engine was available.

**Solution:** Implemented an upsell algorithm entirely in Liquid — iterate `collections.all.products` (paginated at 250), match shared tags with the current product, limit to 4 results. This runs at render time with no external API calls. Trade-off: upsell results are limited to the pagination batch and don't use machine learning. For production, this could be replaced with Shopify's `product.recommendations` object or a dedicated app.

### 3. Custom Before/After Slider

**Challenge:** Building a drag-enabled image comparison slider from scratch without libraries.

**Solution:** Pure CSS/JS implementation using `clip-path: inset(0 calc(100% - var(--pos)) 0 0)` on the "before" image. The handle position is controlled by a CSS custom property `--pos` updated via pointer events. Mouse, touch, and keyboard input are all handled independently. Trade-off: no touch-friendly momentum or snap points, but the implementation is under 100 lines and has zero dependencies.

### 4. Mobile-First Gallery

**Challenge:** The design required a desktop grid gallery AND a mobile touch slider from the same image set.

**Solution:** Both layouts share the same `product.images` source. Desktop renders a featured image + CSS grid. Mobile hides the grid and shows a touch slider with progress bar. The lightbox is shared across both views. JavaScript initialises differently based on `window.innerWidth` and re-initialises on resize with debouncing.

### 5. AJAX Cart with Toast Notifications

**Challenge:** The sidebar add-to-cart and promo add-to-cart needed to update the cart asynchronously and provide visual feedback.

**Solution:** Both implementations use `fetch('/cart/add.js')` with a shared `dispatchCartUpdate()` function that fetches the updated cart and dispatches a `cart:updated` custom event. A lightweight toast component appears with the product title and a "View cart" link, auto-dismissing after 4 seconds. The promo section also handles variant selection before adding.

### 6. Section-Level Theming Without a Page Builder

**Challenge:** Each section needed to be independently customisable through the Theme Editor without CSS conflicts.

**Solution:** All section styles use `#shopify-section-{{ section.id }}` as a scoping selector and output CSS custom properties from Liquid settings. This gives each section instance unique styling without cascade leakage, while giving merchants full control over colours, typography, and spacing.

---

## Future Improvements

Given additional development time, the following enhancements would be prioritised:

1. **Predictive search integration** — Connect the header search overlay to Shopify's predictive search API for real-time suggestions
2. **Section Rendering API (SRA)** for add-to-cart — Return updated cart drawer HTML fragments instead of client-side DOM manipulation
3. **JSON-LD structured data** — Enhance existing product schema with review, FAQ, and breadcrumb structured data for SEO
4. **Image preloading** — Implement critical image preloading for the gallery's first image and hero banners
5. **Keyboard trap management** — Trap focus within the mobile drawer and lightbox when open (currently only Escape closes them)
6. **Touch feedback for slider pagination** — Add haptic feedback or visual snap indicators for mobile slider interactions
7. **CSS `@container` queries** — Replace media queries with container queries where sections are used in different contexts
8. **Unit tests** — Add Jest-based tests for critical JavaScript functions (price formatting, cart operations, slider logic)
9. **Web Component migration** — Refactor reusable interaction patterns (sliders, accordions, modals) into native custom elements
10. **Dynamic section groups** — Make header and footer section groups editable without theme code changes

---

## Final Notes

This project demonstrates a production-quality Shopify implementation from Figma design to functional theme. Key architectural decisions prioritise:

- **Shopify best practices** — JSON templates, section schema, metafield access, asset pipeline, Theme Editor compatibility
- **Maintainability** — Modular sections with clear naming conventions, scoped styles, separated concerns
- **Scalability** — The section-based architecture supports adding new features without modifying existing code
- **Pixel-perfect implementation** — Configurable typography, spacing, colours, and layout at the section level enable precise design matching
- **Dynamic architecture** — Zero hardcoded product content. Every piece of text, image, price, and option flows from Shopify's native objects and metafields

The result is a theme that is both visually faithful to the design and architecturally sound for long-term maintenance and extension.

---

**Built by Hamza Faiz**

---

# KNR Test 2 – Gamified Cart Drawer

A fully gamified cart drawer that adds **progressive rewards** — a free-shipping progress bar, free samples (up to 5), and a free gift at a spend threshold — to drive AOV and engagement. All copy, thresholds, and variant IDs are configurable via **Theme Editor > KNR Cart Drawer** (37 settings).

## Key Features

- **Free Shipping Progress Bar** — Animated bar with tiered thresholds, configurable messages, and dynamic remaining-amount display. Actual free shipping is enforced at checkout via **Shopify native shipping settings** (Settings → Shipping and delivery → price-based rate). The progress bar threshold (`knr_threshold_shipping`) must match the Shopify admin free-shipping minimum for a consistent customer experience.
- **Free Samples** — Slide-out drawer with product cards; quantity limit (1–5) configurable via Theme Editor. Uses AJAX to add/remove from cart.
- **Free Gift** — Auto-added/removed via AJAX when cart subtotal crosses a configurable threshold. Variant ID is set in Theme Editor.
- **Cart Item Reviews** — Star-rating display (from metafields) shown directly on each cart line item. Built from `cart.items` only — no full-catalog pagination.
- **Badge Count** — Live cart badge updates with correct DOM targeting (`span`-safe).
- **Full AJAX** — All interactions use Shopify's `/cart/add.js`, `/cart/change.js`, and `/cart/update.js` for a seamless, no-reload experience.

## New Files

| File | Purpose |
|---|---|
| `sections/knr-cart-drawer.liquid` | Section definition, schema with 37 settings, theme app extension integration |
| `snippets/knr-cart-drawer-render.liquid` | Renders progress bar, sample drawer, gift notification, cart items (with reviews), and totals |
| `snippets/knr-cart-drawer-progress.liquid` | Progress bar HTML + tiered messages |
| `snippets/knr-sample-drawer.liquid` | Sample product selection — dynamic slot rendering |
| `snippets/knr-cart-item.liquid` | Single cart line item with image, title, variant, price, quantity controls, metafield star ratings |
| `snippets/knr-icon-gift.liquid` | Gift SVG icon |
| `snippets/knr-icon-sample.liquid` | Sample SVG icon |
| `snippets/knr-icon-shipping.liquid` | Shipping SVG icon |
| `assets/knr-cart.css` | Cart drawer and sample drawer styles |
| `assets/knr-cart.js` | All AJAX cart logic, badge updates, progress bar animation, sample selection, gift auto-add/remove |

## Modified Files

| File | Change |
|---|---|
| `layout/theme.liquid` | Added `{% render 'knr-cart-drawer-render' %}` with 37 `settings.knr_*` parameters; included `knr-cart.css` and `knr-cart.js` |
| `config/settings_schema.json` | Added `KNR Cart Drawer` settings block |

## Architecture Notes

- **Theme Editor as source of truth** — All 37 configurable values (thresholds, copy, variant IDs, toggles) are read from `settings.knr_*` at render time; zero hardcoded values.
- **Dynamic sample slots** — The sample drawer renders exactly `max_samples` slots (default 3) via Liquid `for` loop, not hardcoded divs.
- **Review map from cart** — The review-rating lookup is built by iterating `cart.items` only, avoiding full-catalog pagination that would tank page load.
- **Concurrency safety** — A client-side `isMutatingSamples` flag prevents the sample module from re-rendering while an AJAX mutation is in flight.
- **Badge DOM safety** — The badge update function (`assets/knr-cart.js`) checks for a child `<span>` before setting `textContent`, preserving any inner structure.
- **Free shipping via Shopify native rules** — The progress bar is purely a visual engagement tool. Actual free shipping is applied at checkout by Shopify's own shipping engine (price-based rate in Settings → Shipping and delivery). This avoids custom discount logic and keeps checkout reliable.
