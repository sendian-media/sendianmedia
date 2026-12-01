# Webfolio (Nuxt) — page and section research

Reference: `https://webfolio-nuxtjs.vercel.app/`. The root is a demo index that links every demo page; all routes below were fetched directly and returned HTTP 200 with server-rendered HTML (no JS required to read structure). Crawled 2026-12-01.

This is a ThemeForest product ("Webfolio – Digital Agency & Creative Portfolio Template", `https://themeforest.net/item/webfolio-digital-agency-creative-portfolio-template/50476003`) with its own docs at `https://uicamp.smartinnovates.net/docs/nuxtjs`. Everything below is structural observation for planning purposes; none of its copy or assets are reused.

## Route set

| Route | Page | Sections in order |
| --- | --- | --- |
| `/` | Demo index | link list to the five homes and every inner page |
| `/home-main` | Home — "Best way to build great website." | intro hero + `12k+` stat → services → selected works (fade) → featured services → team → testimonials → client carousel → contact marquee |
| `/home-creative-agency` | Home — "Full services / Digital agency" | hero → services list → about/skill → 3 stats → selected works → "Why choose us" accordion → team → testimonial band → client carousel → blog → contact marquee |
| `/home-digital-agency` | Home — "We provide our creative digital service." | hero + `100%` satisfaction → 4 numbered services → "Why choose us" accordion → 3 stats → portfolio tabs (5 numbered works) → featured services → testimonials → client carousel → blog → contact marquee |
| `/home-modern-studio` | Home — work-card hero carousel | services inline → about → 3 stats → selected works → featured services → team → testimonial band → client carousel → blog → contact marquee |
| `/home-personal` | Home — "I'm Oliver Jackson, product designer" | marquee → about author → work cards → skill list → testimonial band → client carousel → blog → contact marquee |
| `/page-about` | About Studio | page intro statement → 3 stats → 3 featured services → team grid + "Become our member" card → testimonial cards → client carousel → blog → contact marquee |
| `/page-services` | "Our Services" | hero → 4 numbered services → "Why choose us" accordion → 3 stats → testimonials → client carousel → blog → contact marquee |
| `/page-services-details` | Service detail ("UI/UX Design") | hero → description + long copy + discipline list + 2 stats → "How It Work" 4 steps → "Why choose us" accordion → contact marquee |
| `/page-team` | "Our Team" | hero → about + skill bars (90 %, 80 %) → 3 stats → team grid + join card → contact marquee |
| `/page-team-details` | Person page ("Aron Bowers") | hero → name, role, bio, RESPONSIBILITY, Experience, Date of birth, Email, Phone → 3 featured services → contact marquee |
| `/page-contact` | "Get In Touch" | hero → three contact blocks (phone / address / email) + message form → footer |
| `/page-FAQ` | "Frequency" | hero → FAQ accordion (4 items) → 3 stats → testimonial band → client carousel → blog → contact marquee |
| `/portfolio-creative` | Portfolio | alternating full-width project rows (title + category) |
| `/portfolio-creative-carousel` | Portfolio | "Selected Works." carousel, cards with category, title, "View Project" |
| `/portfolio-gallery` | "Portfolio Gallery" | masonry image gallery → contact marquee |
| `/portfolio-grid` | "Portfolio Grid" | "Latest Projects" + filter tabs (All / Design / Development / Marketing / Web Design) + card grid (image, title, category) |
| `/portfolio-masonry` | "Masonry" | "Latest Projects" + masonry grid → contact marquee |
| `/project-details` | Case study ("Technology Process") | project meta (Category, Client, Start Date, Designer) → `01. The Challenge` → `02. The Solution` → prev/next project + "all Projects" |
| `/blog-classic` | "Blog Standard" | list of post cards (author, date, title, "Read more") |
| `/blog-grid-3column` | "Blog Grid 3" | 3-column post grid |
| `/blog-grid-sidebar` | "Blog Grid" | post list + sidebar: search field, categories with counts, latest posts, tag list |
| `/blog-details` | Post | post head (title, author, date, comment count) → body with `h4` subheads, pull quote, ordered/unordered lists → tags → comment form → related posts |
| `/page-404` | "404 / PageNotFound" | 404 block → contact marquee |

Sources for each row are the route itself, e.g. `https://webfolio-nuxtjs.vercel.app/home-digital-agency`.

## Recurring blocks (component inventory)

| Block | Appears on | Content it needs |
| --- | --- | --- |
| Header | every page | logo, five dropdown groups (Demos, Pages, Portfolio, Blogs), contact CTA button |
| Section header | every content section | eyebrow (`Our Services`, `Our Portfolio`, `Our Blogs`, `Our Specialize`, `Why choose us?`, `About Us`, `Testimonials`), two-line heading (second line styled differently), optional "View All" link |
| Hero | every page | one short `h1` broken over two lines, one supporting sentence, optional single stat, optional CTA |
| `services-modern` | home-digital, page-services | 4 rows: description, service name, `01`–`04` index |
| `services-inline2` | page-about, page-team-details | 3 columns: index, category label, service name, one-line description |
| `feat` (featured services) | home-main, home-digital, home-modern, page-services-details | 4 numbered items: `01.` + name + one-line description, "View All" |
| `intro-accord` | home-creative, home-digital, page-services, page-services-details, page-FAQ | "Why choose us?" + heading + 3–4 accordion rows, each a title and one paragraph |
| `numbers-crev` | every inner page and four homes | exactly 3 stats: `100%` Clients Satisfaction, `6700` Projects Completed, `34 +` Awards Achievement |
| Portfolio preview | four homes | eyebrow `Our Portfolio`, heading `Selected / Works.`, "View All", 4–5 numbered works with title + category |
| `portfolio-tab` | home-digital | same as above plus filter tabs; works numbered `01.`–`05.` |
| `team-crev2` | home-creative, page-about, page-team | eyebrow `Our Team`, heading `Meet our / legends.`, "Join to us" card, 5–6 people: photo, name, role |
| Testimonials (3 layouts) | all homes, page-about, page-services, page-FAQ | quote, author, role, optional category label above the quote; one layout sits on a background image |
| `clients-carso` | every home and most inner pages | heading "We're proud to work with a diverse range of companies.", line "More than 200+ companies trusted us worldwide", logo carousel |
| `blog` | all homes, page-about, page-services, page-FAQ | eyebrow `Our Blogs`, heading `Latest / News.`, "View All", 2–3 cards: author, date, title, "Read more" |
| `call-marq` | every page above the footer | infinite marquee alternating "Get In Touch" and "Contact Us", linking to contact |
| Footer | every page | four columns: address/email/phone, Useful Links (About, Services, Blog, Contact), newsletter email field, copyright |

## Conventions worth copying

- Every content section is labelled with a two-word eyebrow and a two-line headline. The second line is visually demoted, which keeps headlines short and preserves rhythm in a narrow column.
- Numbers are used as structure, not decoration: `01`–`04` on service rows, `01.`–`05.` on works, `01 .` / `02 .` on case-study blocks.
- Exactly one stat band, always the same three slots, repeated on nearly every page.
- One global CTA band (the marquee) instead of per-section CTA buttons; sections end and the marquee does the asking.
- Portfolio and blog each ship four layout variants; the *content model* is identical (title, category/tag, cover, meta line), only the grid changes.

## Which home variant fits a B2B agency

`/home-digital-agency` is the closest fit for Sendian: it leads with a service promise rather than a portfolio, puts the four services immediately after the hero, follows with "Why choose us" and the stat band, and only then shows work. `/home-personal` is a freelance template and should be ignored; `/home-main` and `/home-modern-studio` are portfolio-led and suit a studio with strong visual work; `/home-creative-agency` duplicates the digital-agency structure with a different hero and is the better second reference for section ordering.

## What not to take

- **The five home variants and four portfolio / four blog layouts.** They exist to sell a template. Sendian needs one of each.
- **The fake numbers.** `100%`, `6700`, `34+`, `42+`, `12k+` are placeholders.
- **`/page-team-details`.** Date of birth, phone and email on a public page are a privacy liability for a real agency.
- **Sidebar blog widgets with counts** (`Business 33`, `Design 45`) unless Sendian actually has that many posts.
- **Accordion "Why choose us" on every page** — it repeats three times across the template; once is enough.

## Limits of this research

Only the demo pages listed above were crawled; the template's docs site and any client-only routes were not. Section identification comes from `class` names and rendered text, so purely decorative blocks (cursor effects, preloaders, background videos) are not enumerated. No visual comparison was made against Sendian's current design — the companion draft makes those judgements explicitly.
