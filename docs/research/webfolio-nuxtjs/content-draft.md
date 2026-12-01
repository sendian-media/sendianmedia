# Page-by-page content draft — Sendian Media

Companion to [README.md](README.md). That file records what the Webfolio template contains; this one proposes what Sendian should put on each page, mapped onto the routes Sendian already has (`src/pages/[locale]/`: home, work, work detail, services, service detail, approach, about, insights, insight detail, contact, privacy, 404).

Template → Sendian mapping:

| Webfolio | Sendian | Verdict |
| --- | --- | --- |
| 5 home variants | `/` | take `/home-digital-agency`'s section order |
| 5 portfolio layouts + project detail | `/work/`, `/work/[slug]/` | take the grid layout and the case-study blocks |
| services + service detail | `/services/`, `/services/[slug]/` | take the numbered rows and "how it works" |
| about | `/about/` | take the intro statement, team grid, stat band |
| team + team detail | `/team/` (new) | take the grid; drop the person-detail page |
| FAQ | `/faq/` (new) | take the accordion |
| blog ×4 + detail | `/insights/`, `/insights/[slug]/` | take one list layout and the post anatomy |
| contact | `/contact/` | take the three contact blocks |
| — | `/approach/` | Sendian-only, keep |

Rules used throughout: no invented statistics, no client names, no result claims. `[owner input]` marks anything that needs a real figure, name or approval. Every proposed string has Arabic alongside; Arabic follows the site's existing terms (الهوية، التسويق الرقمي، الإنتاج الإعلامي، الاتصال المؤسسي) and is short enough to survive RTL.

---

## Global blocks

### Header
Unchanged navigation, plus one addition from the template: the CTA is always visible rather than only in the footer band.

| Slot | English | Arabic |
| --- | --- | --- |
| CTA | Let's talk | لنتحدث |

### Footer
Template's four-column footer, adapted. Newsletter stays only if an ESP is connected.

| Slot | English | Arabic |
| --- | --- | --- |
| Column 1 heading | Start a conversation | ابدأ المحادثة |
| Column 1 lines | Doha, Qatar · [owner input: street address] · hello@sendianmedia.com · [owner input: phone] | الدوحة، قطر · [owner input] · hello@sendianmedia.com · [owner input] |
| Column 2 heading | Explore | استكشف |
| Column 2 links | Work · Services · Approach · Insights · About | الأعمال · الخدمات · المنهج · رؤى · عن الوكالة |
| Column 3 heading | Newsletter — optional | النشرة البريدية — اختياري |
| Column 3 body | One email a month. Agency thinking, no pitch. | رسالة واحدة شهريًا. أفكار وكالة، بلا عروض. |
| Column 4 | Privacy · © Sendian Media | الخصوصية · © سنديان ميديا |

### CTA band (above footer, every page)
The template repeats a scrolling "Get In Touch / Contact Us" marquee. A single quiet band is the Sendian version.

| Slot | English | Arabic |
| --- | --- | --- |
| Heading | Have something in mind? | لديك فكرة في ذهنك؟ |
| Body | Tell us what you are building. We will tell you what it takes. | أخبرنا بما تبنيه. ونخبرك بما يتطلبه. |
| CTA | Start a conversation | ابدأ المحادثة |

---

## `/` — Home

Purpose: prove the agency thinks in systems, then route to work or contact. Primary CTA: contact. Current sections stay; four are added.

| # | Section | Status | Job | Content slots | Draft copy |
| --- | --- | --- | --- | --- | --- |
| 1 | Hero | exists | position the agency in one line | overline, headline, one sentence, two actions | Overline: `Marketing & creative agency · Doha` · AR `وكالة تسويق وإبداع · الدوحة`. Headline stays as is. |
| 2 | Discipline strip | exists | signal breadth immediately | five discipline labels | unchanged |
| 3 | Selected work | exists | show range and craft | 5–6 projects, cover, title, service, year | unchanged |
| 4 | Philosophy | exists | the argument for integration | headline, one paragraph | unchanged |
| 5 | Connected thinking | exists | prove the argument channel by channel | six channels, promise + description | unchanged |
| 6 | Capabilities | exists | name what is bought | six capability cards | unchanged |
| 7 | **Why work with us** | **add** | answer the objection before it is raised | eyebrow, two-line heading, four accordion rows | Eyebrow `Why Sendian` · AR `لماذا سنديان`. Heading `Reasons teams / stay with us.` · AR `أسباب تجعل الفرق / تبقى معنا.` Rows below. |
| 8 | **Numbers** | **add, conditional** | credibility | three stats only if verified | Row 1 `[owner input: years]` `Years in market` · AR `سنوات في السوق`. Row 2 `[owner input: clients]` `Brands served` · AR `علامات خدمناها`. Row 3 `[owner input: languages \| markets]` — if no real figures exist, ship the band with three qualitative statements instead of numbers. |
| 9 | **Testimonials** | **add** | third-party voice | 3 quotes, author, role, company | Quote 1 `[owner input: quote]` — `[owner input: name], [role], [company]`. Do not draft quotes; use only approved ones. |
| 10 | **Client logos** | **add, conditional** | trust | 6–8 logos with written permission | Heading `Some of the brands we work with.` · AR `بعض العلامات التي نعمل معها.` Only clients who have approved use of their mark. |
| 11 | Integrated story | exists | case study depth | one featured project | unchanged |
| 12 | Process | exists | reduce perceived risk | five steps | unchanged |
| 13 | **Insights preview** | **add** | evidence of thinking | 3 latest posts | Eyebrow `Insights` · AR `رؤى`. Heading `How we think / out loud.` · AR `كيف نفكر / بصوت مسموع.` Link `All insights` · AR `كل الرؤى`. |

**Why work with us — the four rows** (template uses three; four is the ceiling before it becomes a list):

| Row | English title | English body | Arabic title | Arabic body |
| --- | --- | --- | --- | --- |
| 1 | One team, one plan | Strategy, design and media sit in the same room, so nothing gets re-briefed three times. | فريق واحد وخطة واحدة | الاستراتيجية والتصميم والإعلام في مكان واحد، فلا تُعاد البداية ثلاث مرات. |
| 2 | Bilingual by default | English and Arabic are written together, not translated at the end. | ثنائية اللغة من البداية | نكتب الإنجليزية والعربية معًا، لا نترجم في النهاية. |
| 3 | Measured, not guessed | Every channel has a definition of success before the first asset is made. | قياس لا تخمين | لكل قناة تعريف للنجاح قبل إنتاج أول أصل. |
| 4 | You own everything | Files, accounts and documentation are handed over, in your name. | كل شيء ملكك | نسلّم الملفات والحسابات والوثائق باسمك. |

Data needed: four accordion pairs; three verified stats or a decision to drop the band; three approved testimonials; client logo permissions; three published articles.

---

## `/work/` — Portfolio index

Template ships five layouts. Take **`/portfolio-grid`**: filters + cards, because it scales and is the only one that helps a visitor find relevant work.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | eyebrow, two-line heading, one sentence | Eyebrow `01 / Portfolio` · AR `01 / الأعمال`. Heading `Work that had / a job to do.` · AR `أعمال لها / هدف واضح.` Sentence `Selected projects across brand, web, media and campaigns.` · AR `مشاريع مختارة في الهوية والويب والإعلام والحملات.` |
| Filters | All + one per service | Labels reuse service names; `All` · AR `الكل` |
| Card | cover, title, service, year | No draft needed; comes from content |
| Empty state | one line | `No projects in this category yet.` · AR `لا توجد مشاريع في هذا التصنيف بعد.` |
| CTA band | global | — |

Data needed: service taxonomy per project (already in content), a year field, and cover images at one aspect ratio.

---

## `/work/[slug]/` — Case study

Template's `/project-details` is thin: meta row, Challenge, Solution, prev/next. Add outcome, and make every block answer a question.

| Section | Content slots | Draft copy (labels, not content) |
| --- | --- | --- |
| Hero | client name, project title, one-line summary, cover | Label only |
| Meta row | Client, Services, Year, Deliverables | `Client` · AR `العميل`; `Services` · AR `الخدمات`; `Year` · AR `السنة`; `Deliverables` · AR `المخرجات` |
| `01` Context | the situation before the work | `01 · Where they started` · AR `01 · نقطة البداية` |
| `02` Approach | what was decided and why | `02 · What we decided` · AR `02 · ما قررناه` |
| `03` What we made | the deliverables, shown | `03 · What we made` · AR `03 · ما أنتجناه` |
| `04` Outcome | measured or qualitative result | `04 · What changed` · AR `04 · ما الذي تغيّر` — content `[owner input: verified outcome]` |
| Next project | prev / next / all work | `Next project` · AR `المشروع التالي`; `All work` · AR `كل الأعمال` |

Data needed: per project — client name (with permission), services, year, deliverables list, 3–5 images, and a verified outcome or an explicit "no published results" note.

---

## `/services/` — Services index

Template's `/page-services`: numbered rows, then "why choose us", stats, testimonials, blog. Keep rows + process, drop the repetition.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | eyebrow, two-line heading, sentence | Eyebrow `02 / Capabilities` · AR `02 / القدرات`. Heading `What we do, / and how it connects.` · AR `ما نقدمه، / وكيف يتكامل.` Sentence `Eleven services, delivered as one system rather than eleven vendors.` · AR `إحدى عشرة خدمة تُقدَّم كمنظومة واحدة لا كأحد عشر مورّدًا.` |
| Service rows | index, name, one-line description, link | Reuse `services.ts`; row format `01 · Branding & identity · one line · →` |
| Process | 5 steps | Reuse `process.ts` |
| FAQ | 4 questions | Pull from `/faq/` — e.g. `How long does a brand identity take?` · AR `كم تستغرق الهوية البصرية؟` |
| CTA band | global | — |

Data needed: nothing new; copy already exists in `src/content/services.ts`.

---

## `/services/[slug]/` — Service detail

Template's `/page-services-details`: description + long copy + discipline list + 2 stats + "How It Work" + accordion + CTA. Take all but the stats.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | service name, one sentence | from `services.ts` |
| What this covers | 4–6 deliverables | Heading `What this includes` · AR `ما تشمله الخدمة` |
| How it runs | 4 numbered steps | Heading `How it runs` · AR `كيف تسير` — steps `01 Discover` · `02 Define` · `03 Make` · `04 Launch and measure` · AR `01 الاستكشاف` · `02 التحديد` · `03 الإنتاج` · `04 الإطلاق والقياس` |
| Proof | 2–3 related projects | Heading `Where we have done this` · AR `أين طبقناها` |
| Related services | 2–3 cross-links | Heading `Often paired with` · AR `غالبًا مع` |
| CTA band | global | — |

Data needed: for the eleven services, a deliverables list and a related-project mapping. This is the largest content gap in the current site.

---

## `/about/` — About

Template's `/page-about` order works: statement → stats → services → team → testimonials → clients → blog.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Intro statement | one large sentence | Heading `A studio built around one idea: everything a brand says should agree.` · AR `وكالة قامت على فكرة واحدة: أن يتفق كل ما تقوله العلامة.` |
| Story | 2 short paragraphs | Para 1 `Sendian Media was built by people who kept watching good work get undone by a disconnected plan.` · AR `تأسست سنديان ميديا على يد فريق لاحظ مرارًا أن عملًا جيدًا يفقده التشتت.` Para 2 `We work in one room, in two languages, on one plan.` · AR `نعمل في مكان واحد، بلغتين، وعلى خطة واحدة.` |
| Numbers | 3 verified stats | see Home §8 |
| Team preview | 4–6 people, name, role, portrait | link `Meet the team` · AR `تعرّف على الفريق` |
| Testimonials | 3 approved quotes | see Home §9 |
| Clients | logo row | see Home §10 |
| CTA band | global | — |

Data needed: founder-approved studio story, team portraits, roles.

---

## `/approach/` — unchanged

Sendian-only page; the template has no equivalent. Keep it as the place the "Why work with us" rows link to in full.

---

## `/team/` — new

Template's `/page-team`, minus the person-detail page.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | eyebrow, heading, sentence | Eyebrow `Team` · AR `الفريق`. Heading `The people who / do the work.` · AR `الأشخاص الذين / يقومون بالعمل.` Sentence `Small by design. Everyone here touches the work.` · AR `فريق صغير بقصد. كل فرد هنا يعمل على المشروع مباشرة.` |
| Grid | portrait, name, role | — |
| Join card | one paragraph + CTA | `We hire rarely and carefully.` · AR `نوظّف نادرًا وبعناية.` CTA `See open roles` · AR `الوظائف المتاحة` |
| CTA band | global | — |

Data needed: portraits, names, roles, and written consent for each. **Do not** reproduce the template's person page (date of birth, phone, email).

---

## `/insights/` — Insights index

Template's `/blog-grid-sidebar` (list + categories + tags), without the fake counts.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | eyebrow, heading, sentence | Eyebrow `06 / Insights` · AR `06 / رؤى`. Heading `Notes from / the work.` · AR `ملاحظات / من العمل.` |
| Post list | cover, title, category, date, reading time | — |
| Filters | category + tag chips, no counts | `All` · AR `الكل` |
| Empty state | one line | `Nothing here yet.` · AR `لا شيء هنا بعد.` |
| CTA band | global | — |

## `/insights/[slug]/` — Post

Template's `/blog-details` anatomy: head, subheads, pull quote, lists, tags, comments. Drop comments (no moderation budget); keep the rest.

| Slot | English | Arabic |
| --- | --- | --- |
| Byline | By [name] · [date] · [reading time] min read | بقلم [name] · [date] · قراءة [reading time] دقيقة |
| Tags label | Filed under | ضمن |
| Related heading | Read next | اقرأ بعدها |
| Share label | Share | شارك |

---

## `/contact/` — Contact

Template's `/page-contact`: three contact blocks + four-field form. Add a company field and a "what is this about" selector.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | heading, sentence | Heading `Tell us what / you are building.` · AR `أخبرنا بما / تبنيه.` Sentence `One of us replies within [owner input: SLA].` · AR `يرد أحدنا خلال [owner input].` |
| Contact blocks | phone, address, email | Labels `Call` · AR `اتصل`; `Visit` · AR `زيارة`; `Write` · AR `راسلنا` |
| Form | Name, Email, Company, Subject (select), Message, consent | Placeholders `Your name` · `name@company.com` · `Company` · `What is this about?` · `A few lines are enough.` · AR `اسمك` · `name@company.com` · `الشركة` · `ما موضوع الرسالة؟` · `بضعة أسطر تكفي.` Submit `Send message` · AR `أرسل الرسالة` |
| Subject options | Brand and identity · Website · Campaign · Media production · Something else | الهوية · الموقع · حملة · إنتاج إعلامي · شيء آخر |
| Success state | one line | `Message received. We will reply within one working day.` · AR `وصلتنا رسالتك. سنرد خلال يوم عمل.` |

Data needed: real SLA, phone, address, and the inbox that receives submissions.

---

## `/faq/` — new

Template's `/page-FAQ`. Grouped accordion, no stat band, no blog strip.

| Section | Content slots | Draft copy |
| --- | --- | --- |
| Hero | heading, sentence | Heading `Questions we / get asked.` · AR `أسئلة / تتكرر.` |
| Group 1 — Working together | 4 questions | `How does a project start?` · AR `كيف يبدأ المشروع؟`; `How long does a typical engagement take?` · AR `كم يستغرق المشروع عادة؟`; `Do you work with in-house teams?` · AR `هل تعملون مع الفرق الداخلية؟`; `What do you need from us?` · AR `ما الذي تحتاجونه منا؟` |
| Group 2 — Scope and pricing | 3 questions | `How is pricing structured?` · AR `كيف تُحدد الأسعار؟`; `Can we start with one service?` · AR `هل يمكن البدء بخدمة واحدة؟`; `Do you work in Arabic and English?` · AR `هل تعملون بالعربية والإنجليزية؟` |
| Group 3 — After launch | 3 questions | `Who owns the files and accounts?` · AR `لمن تعود الملفات والحسابات؟`; `Do you offer maintenance?` · AR `هل تقدمون الصيانة؟`; `How are results reported?` · AR `كيف تُعرض النتائج؟` |
| CTA band | global | — |

Data needed: approved answers to all ten questions — this page cannot be drafted honestly without them.

---

## `/404/`

Template's 404 plus its marquee. Keep it to three elements.

| Slot | English | Arabic |
| --- | --- | --- |
| Code | 404 | 404 |
| Heading | This page moved on. | هذه الصفحة لم تعد هنا. |
| CTA | Back to home | إلى الرئيسية |

---

## Content Sendian must supply

1. Three verified numbers, or a decision to run the stat band without numbers.
2. Three approved testimonials with name, role and company.
3. Client logos with written permission, or drop the carousel.
4. Service deliverables + related projects for all eleven services (biggest gap).
5. Studio story, team portraits and roles.
6. Ten FAQ answers.
7. Real contact details and a reply-time commitment.
8. Per project: client, services, year, deliverables, 3–5 images, verified outcome.

## Decisions for the owner

- **Testimonials and client logos are the two sections that cannot be faked.** Both are marked conditional; if the material is not approved, the sections do not ship.
- **The template's strongest idea is the numbered, unified CTA band.** Adopting it means every page ends the same way — that is a positioning decision, not a design one.
- **Four of the template's page families exist to sell a template** (five homes, four portfolio layouts, four blog layouts, person detail). Sending them all into a real build would multiply maintenance for no reader benefit.
