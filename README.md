# MyFileHub website

Static site for GitHub Pages. Source files live in `src/`; the built pages sit in the repo root.

## Structure

- `site.config.json`: site name, page list (file, nav label, title, description) and footer links.
- `src/layout.html`: shared page shell (head, header with nav, footer, scripts).
- `src/pages/*.html`: content for each page only, without the header or footer.
- `src/styles.css`: design tokens (colors, type, radius), light and dark themes, and reusable components.
- `src/app.js`: shared behavior (reveal masked identifiers, search for people cards).
- `build.py`: assembles everything into the root.

## Build

    python3 build.py

Run this after any change in `src/` or `site.config.json`, then commit the generated files too.

## Add a page

1. Create `src/pages/<name>.html` with the page content in a `<main>`-free fragment, for example `<header class="page-head">…</header>` then `<section class="section">…</section>`.
2. Add an entry to `pages` in `site.config.json`:
   `{"file": "name.html", "label": "Name", "title": "Name", "description": "One sentence for search engines.", "content": "name.html"}`
3. Run `python3 build.py`.

Set `"hidden_from_nav": true` to leave a page out of the nav while keeping it reachable.

## Components to reuse

- Layout: `.section`, `.section-head`, `.grid-6` with `.span-2` / `.span-3`, `.page-head`.
- Content: `.card` (`.card-feature` for an accent card), `.steps`, `.band`, `.notice`.
- People: `.stats` / `.stat`, `.toolbar` with `.search`, `.people` with `.pcard`, `.reveal` for masked values (`data-value` and `data-mask` on the value).
