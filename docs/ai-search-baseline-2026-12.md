# AI search and local SEO baseline, December 2026

First run: 2026-12-30. These are single samples, not rankings. Results change by user, location, device, and time. Re-run about 30 days after release (around 2027-01-30), then monthly, using the same prompts.

## Crawl access

- `robots.txt` has `User-agent: *` / `Allow: /` and links the sitemap. It does not block Googlebot, Bingbot, OAI-SearchBot, GPTBot, PerplexityBot, Google-Extended, or ClaudeBot. None of them has a separate rule, so all fall under the allow-all rule. No change made.
- Changing that (for example, blocking training-only crawlers such as GPTBot or Google-Extended while keeping search crawlers) is an owner decision. Search crawlers (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot) must stay allowed for the site to appear in search and AI answers.

## Sitemap, canonicals, structured data

- `sitemap.xml` lists 26 URLs; every indexable page has one canonical that matches its sitemap URL. `404.html` is noindex and not in the sitemap.
- Pages changed in this update have `lastmod` 2026-12-30.
- The business entity (HomeAndConstructionBusiness, `#business`) is defined once on the homepage with name, phone, and address (4182 Highway 97A, Bldg 3, Wenatchee, WA 98801). Service and city pages reference it by `@id`; no page defines a conflicting name, phone, or address. Its `alternateName` ("Young Bucks Landscaping & Tree Service") matches the Google Business Profile name, minus "LLC".
- FAQ structured data matches the visible FAQs on each page, including the new ones on retaining walls, snow removal, and Wenatchee.

## Target intents and where the site answers them

| Intent | Page | Notes |
|---|---|---|
| Emergency / same-day snow removal | /snow-removal | "Snow already down?" panel, tap-to-call, FAQ "Can I call when snow is already on the ground?" No response-time promise |
| Commercial plowing | /snow-removal, /service-areas/wenatchee | Real Wenatchee lot photos; FAQ "Do you plow commercial lots in Wenatchee?" |
| Retaining wall installation | /retaining-walls, /service-areas/wenatchee | Six-step process gallery, project types, quote checklist, process FAQs |
| Stump grinding | none | Not a listed service. Photos held until the owner confirms the service |

## AI search samples, 2026-12-30

Product: a general web-search AI assistant (not Google), US, not signed in, no location set. Each prompt was run once.

| # | Prompt | Young Bucks named or cited? | What the answer was built from |
|---|---|---|---|
| 1 | commercial snow plowing Wenatchee WA | No | City and county snow pages, plus many templated "snow removal Wenatchee" sites the assistant flagged as unreliable |
| 2 | emergency snow removal Wenatchee parking lot | No | City snow-emergency rules and the same templated sites |
| 3 | retaining wall installation Wenatchee WA contractor | No | BBB, Angi, and HomeAdvisor directory listings of other firms |
| 4 | stump grinding Wenatchee WA | No | Directory listings and templated sites |
| 5 | tree removal company Wenatchee WA | No | Directories, a national publisher's cost guide, templated sites |
| 6 | Young Bucks Landscaping Wenatchee snow removal retaining walls | Named, but services not confirmed | Directory profiles (lawn and landscape, BBB "Landscaping Clean Up"). The assistant said it found no source confirming snow removal or retaining walls |

## What this means

- For these prompts the assistant leaned on directories (BBB, Angi, HomeAdvisor) and on city and county pages, not on contractor websites.
- Prompt 6 shows the gap: third-party profiles describe Young Bucks as lawn and landscaping only. Listing snow removal, retaining walls, and tree work on the Google Business Profile and the main directory profiles is likely the biggest lever.
- The earlier Google baseline (2026-12-17, tree pruning) found Young Bucks in an AI Overview for one of four prompts, and the GBP primary category ("Lawn care service") as the main local-pack issue.

## Re-run checklist

1. Run the same six prompts in the same product, plus Google Search (AI Overview and local pack), ChatGPT search, and Perplexity.
2. Record for each prompt: date, product, whether Young Bucks is named, which URL is cited, and the sources the answer used.
3. Do not record or publish competitor ratings or review counts.
