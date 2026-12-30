# Development standards

Design and development rules for this site. They apply to every branch, worktree, and contributor, human or automated.

This file is version-controlled but not published. The site deploys the repository root, so `_redirects` keeps internal files off the website (see section 12). Still keep client contact details, credentials, account names, and machine-specific paths out of it. Private project notes belong in an untracked, git-ignored `CLAUDE.md`.

## 1. Stack and workflow

- Static HTML, CSS, and vanilla JavaScript. No framework, no build step, no package manager.
- Shared code: `css/style.css`, `js/main.js`, `js/reviews-data.js`. Every page loads `reviews-data.js` before `main.js`.
- Every push to `main` publishes the live site. Work on a feature branch, open a pull request, wait for the hosting preview check, and merge only with the site owner's approval for that release.
- After a release, fetch the live pages and the versioned CSS and JS and compare them with the merged files. Do not call a release live until that check passes.
- Never force-push, rewrite history, or change hosting, DNS, or deployment configuration as part of site work.

## 2. Image containers (the rule behind the December 2026 homepage bug)

Photos inside `<picture>` are absolutely positioned to fill their frame (`<picture>` itself is `display: contents`). An absolutely positioned element is sized against its nearest positioned ancestor, and a CSS `transform` also creates that containing block.

In December 2026 the homepage's circular thumbnail frame was `position: static`:

- While its card waited to animate, the reveal `transform` made the card the containing block, so the photo overflowed the circle.
- When the animation finished, nothing near it was positioned, so the photo was sized to the viewport. It covered the top of the page under the header, and the circle went blank.
- On tall screens it broke immediately, which made it look intermittent.

Rules:

- **Every element that contains an absolutely positioned image or video must itself be positioned** (`position: relative`, or absolute/fixed). The current frames are listed in the "QC 2026-12" block of `css/style.css`. Add every new photo frame to that list.
- Scope absolute-fill rules to a named frame (for example `.media-frame > picture > img`). Never write a broad rule such as `picture img { position: absolute }`.
- Never rely on an animation `transform` to contain children.
- Check: every visible image's box must sit inside its frame after load, while scrolling, back at the top, and after a resize. Include a tall desktop viewport such as 1440×1700.

## 3. Scroll animations

- Only `.reveal` elements that start fully below the first screen are animated. The hero, navigation, mobile menu, forms, call-to-action bands, emergency notices, popup, and quote modal are never hidden.
- Motion is opacity plus at most 8px upward, about 300ms, ease-out. No stagger delays. When one element in a section reveals, the whole section reveals with it.
- Containers that hold images, pictures, or video fade only. Never translate, scale, or clip them.
- Trigger early (IntersectionObserver with a positive bottom root margin) and keep the scroll, resize, load, and timed sweeps as fallbacks.
- Content must stay visible if JavaScript fails: CSS hides only the `.armed` class, which only JavaScript adds.
- `prefers-reduced-motion: reduce` turns off all reveal motion and hover movement.
- Hover effects stay subtle (a 2–3px lift or a border-color change). No parallax, bouncing, or scroll zooms. If an animation causes a layout or visibility problem, remove it.

## 4. Spacing and composition

- Use the shared spacing tokens, not one-off values:
  - Section spacing: `--space-section`, `--space-band`, `--space-gap`.
  - Inner spacing: `--space-head`, `--space-cta`.
  - Header offset and text width: `--header-h`, `--measure`.
- Size sections to their content. Short content uses `.section-compact`, `.split-2` with `.info-panel`, and `.check-list`. Two sentences do not get a full-height section.
- Vary the layout and avoid stacking full-width photo/text/photo/text rows:
  - Contained `.svc-feature` rows, with a thin divider between consecutive rows.
  - `.svc-cards` / `.svc-card` grids for lists of services.
  - `.area-card` grids for locations.
  - Alternating white and warm-gray backgrounds.
- Use full-bleed imagery only where intended (the homepage video hero, page heroes).
- Hero content clears the fixed header using `--header-h`. Interior heroes are shorter than the homepage hero.
- One heading scale (`.display`, `.h2`, `.h3`). No forced line breaks in headings.
- Buttons are at least 48px tall and show a visible focus ring.
- Primary call to action: "Request a Free Estimate". Secondary: "Call Now".

## 5. Navigation

- No visible breadcrumb navigation anywhere, either as a bar or inside a hero. Keep the BreadcrumbList structured data.
- Keep the red top bar and the main navigation structure. The desktop menu must stay on one line from 1081px up.

## 6. Contact details

- Page text never shows a raw phone number or email address. Use labelled links: "Call Now", "Call Our Team", "Call for Emergency Service"; "Email Us", "Send Us an Email".
- Keep the real `tel:` and `mailto:` destinations, their `aria-label`s, and the existing click tracking, with one event per click.
- Phone and email stay in structured data and form configuration.
- Avoid photos in which a painted phone number is prominent.

## 7. Photography

- Use a photo at most once per page. The Our Work gallery is the only exception. Overlays such as the popup count as part of the page.
- When a page runs out of distinct photos, use a text-only row (`.svc-feature--text`) or a different layout. Never repeat a photo and never use stock imagery.
- Photos use `object-fit: cover`, are never stretched or upscaled, and get alt text describing only what is visible. Name a city only when the location is confirmed.
- New photos go in `assets/photos/` as AVIF at 480, 800, and 1200px plus an 800px JPEG fallback. Name them by what they show and strip their metadata.

## 8. SEO, analytics, and conversion tracking

Layout and content work must not change any of these unless the task explicitly calls for it:

- URLs, titles, meta descriptions, canonicals.
- Structured data (including BreadcrumbList), `sitemap.xml`, `robots.txt`.
- Form field names and the form provider setup.
- Analytics and session-recording IDs, event names, and `service_category` values.
- The `data-service` and `data-placement` attributes that feed tracking.

When a button moves or is renamed, keep its `data-service`, give it a sensible `data-placement`, and test its estimate flow.

- An estimate counts as a lead only after the form provider confirms success. Failed and network-error submissions record nothing.
- Test forms with a mocked `fetch` and obvious fake data. Never send a real test submission without the site owner's approval.
- New pages need a unique title and description, a clean canonical (`https://www.youngbuckslandscapingllc.com/<slug>`, no `.html`, no trailing slash), a sitemap entry, and matching structured data.
- Internal links use the same clean form as the canonical (`/snow-removal`, `/service-areas/wenatchee`, `/` for home), never `.html`. A `.html` link costs every visitor and crawler a 308 redirect.
- Legacy URLs from the old site are 301-redirected in `_redirects`. Add new ones there, pointing straight at the final clean URL (no chains).

## 9. Marketing priorities

- **Promote first:** tree removal, emergency and storm tree work, storm preparedness, hazardous trees, tree trimming, and snow removal.
- **Keep, with less prominence:** landscaping, lawn maintenance, retaining walls, hardscapes, irrigation, and sprinkler service. Never remove or redirect their pages.
- Do not claim services, credentials, ratings, review counts, response times, or availability that the business has not confirmed.

## 10. Cache busting

The host caches `css/style.css` and the `js/` files for up to four hours. Every page references them with a version query, for example `css/style.css?v=20261207c`. **Any change to CSS or JavaScript must bump the version on all pages in the same commit.**

Run this from the repository root instead of editing every page by hand. It sets one new version on all three asset references in every HTML file, and stops without writing anything if a page does not have exactly three:

```sh
NEW=$(date +%Y%m%d%H%M)   # or any new string: letters, digits, . _ -
python3 - "$NEW" <<'EOF'
import pathlib, re, sys
new = sys.argv[1]
pat = re.compile(r'((?:href|src)="/?(?:css/style\.css|js/main\.js|js/reviews-data\.js))(?:\?v=[A-Za-z0-9._-]+)?(")')
pages = sorted(p for p in pathlib.Path(".").rglob("*.html") if ".git" not in p.parts)
updates = {}
for p in pages:
    s = p.read_text(encoding="utf-8")
    t, n = pat.subn(rf"\1?v={new}\2", s)
    if n != 3:
        sys.exit(f"{p}: expected 3 asset references, found {n}; nothing written")
    updates[p] = t
for p, t in updates.items():
    p.write_text(t, encoding="utf-8")
print(f"{len(pages)} pages set to v={new}")
EOF
```

Confirm every page now uses one version for each file:

```sh
grep -rhoE '(css/style\.css|js/main\.js|js/reviews-data\.js)\?v=[A-Za-z0-9._-]+' --include='*.html' . | sort | uniq -c
```

The output should show three lines, each with a count equal to the number of HTML pages and the same version. A new page must include all three references before it is counted. If the script stops on a new page, add the missing reference rather than skipping the page.

After deploying, fetch the versioned CSS and JS from the live site and compare them with the committed files.

## 11. Testing scope

Test what changed, not everything:

- Check the affected templates at one desktop and one phone width. Add 1024px when grids or the navigation change.
- Run the image-containment check from section 2 on the homepage and on any page whose image frames or animations changed.
- Run a mocked estimate submission for every button or form you touched: one lead on success, none on failure, correct service and category. Also test the popup and the hero video if shared JavaScript changed.
- Static checks every time:
  - `js/main.js` parses, and every `href`, `src`, and `srcset` path resolves.
  - All JSON-LD parses, and each page has one H1 and one canonical (`404.html` has no canonical by design).
  - No raw phone number or email address appears in page text, and no photo is repeated on a page.
- A full every-page, every-width audit is not routine. Report plainly what was and was not checked.

## 12. Publishing and internal files

The site deploys the repository root as-is, so every tracked file would be public unless a rule removes it. Two files do that:

- **`_redirects`** (Cloudflare Pages) sends internal files to the homepage with a 301. Cloudflare applies these rules before serving static files, and never publishes `_redirects` itself. Current rules:
  - Every `*.md` file.
  - Everything under `docs/`.
  - `/.gitignore` and `/_config.yml`.
- **`_config.yml`** keeps the same files out of the duplicate GitHub Pages build of this repository.

Rules:

- Internal documentation goes in a Markdown file (`*.md`) or under `docs/`. Never write it as `.html`, `.txt`, `.json`, or any other file type the site serves.
- Keep the internal-file rules at the top of `_redirects`. Do not add a catch-all rule above them.
- Never commit `CLAUDE.md`, `.env` files, credentials, or exports. They stay local and git-ignored.
- After any change to `_redirects`, `_config.yml`, or the set of tracked non-page files, check the preview:
  - Each internal path redirects and `/_redirects` returns 404.
  - Pages, `sitemap.xml`, `robots.txt`, CSS, JS, and images still return 200.
- After the change reaches production, run the same checks on the live domain.
