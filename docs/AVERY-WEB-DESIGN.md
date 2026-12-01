# Avery's web design brief for Shortlist

> **What this is.** Avery's full build prompt (decision 0007: Avery plans the web build, Camila
> builds it), saved word for word below so the team has one copy to point at.
>
> **What is being built now — the DESIGN part, on the current plain HTML/CSS/JS app:**
> the purchase card page and its sections (§3 A–H as far as our card data goes), clickable card
> tiles, brand and voice rules (§7), the copy deck (already in `app/messages.js`), mobile-first
> and accessibility. See `DEVBOOK.md` for what landed and how it was checked.
>
> **⏸ PARKED — the PLATFORM part. Build later, after a team discussion with Rene.**
> Not started, on purpose. These conflict with decisions already recorded, so they need a new
> decision record before anyone builds them:
>
> | Parked item (§ in the prompt) | Conflicts with |
> |---|---|
> | Next.js + TypeScript + Tailwind (§6.1) | 0001 — plain HTML/CSS/JS, no build step |
> | Hosted database, Vercel hosting (§6.1) | 0001 — no server, GitHub Pages |
> | SerpApi Google Shopping prices, cap, cache, admin view (§0, §6.3) | 0003 — Google Shopping scrapers rejected; big-box prices linked, not shown |
> | Typed-query intake and product confirmation (§6.2) | needs a server / price API |
> | Editing cards in the browser: requirements, sources, finalist swaps, bought/dropped (§4) | needs storage |
> | 4 demo cards from recorded API responses (§0) | needs SerpApi |
> | Avery's 5 statuses vs our 9 stages (§3A) | `app/schema.js` STAGES |
> | Trusted / unsure / ignore source labels (§3C) | `app/schema.js` TIERS (most credible / fair / low) |
>
> **Brand note:** §7.1 asks for the brand files "as-is, not redrawn". The team chose the redrawn
> SVGs in `assets/brand/` (Tasks #1 and #2, approved by Rene), used consistently everywhere.
>
> **Scout rule change (team decision, 2026-11-30):** Scout now also waves in the intro at the top
> of the home page. He still never appears next to prices, sources, comparisons or the share message.
>
> **Fonts (§7.3):** done. Nunito and Inter are self-hosted in `assets/fonts/` (SIL Open Font
> License, from Fontsource; license texts saved next to them). No third-party font requests.

---

## Avery's prompt (verbatim)

My Web Design Prompt for Claude Code:

You are building a web app called Shortlist: a purchase research and tracking tool for people buying "considered" things (appliances, tools, electronics, and home goods). It is the opposite of SEO listicles and affiliate blogs. The unit of the product is the PURCHASE CARD: one card per thing the user is shopping for, and the card carries its own research.

Use the name Shortlist in page titles, metadata, the README, and the package name.

Before writing any code, read this whole brief, then reply with (1) a short plan, (2) any questions or conflicts you see, and (3) the milestone breakdown you propose. Wait for my go-ahead before building.

## 0. Constraints (these override everything below)
- This is a class project with a ZERO-dollar budget. Use only free tiers and free tools. Do not add any dependency that requires payment or a credit card. If a feature can't be done for free, tell me and propose a cheaper alternative instead of building it.
- It must be a real, working, deployed app (not a mockup), but it can be small. Prioritize a polished end-to-end demo of one flow over breadth.
- Search API budget: 250 requests/month total on SerpApi's free plan (confirm the current number on the provider's signup page). Enforce a hard cap of 200 in code, log every call, and show remaining budget in a simple admin view.
- No scheduled or background price polling. Prices refresh only when a user clicks "refresh", limited to 2 per card per day, with results cached for 24 hours. Cached results must not count against the budget.
- Demo data: create 4 example cards from REAL saved API responses (recorded once, stored as fixtures): (1) a washing machine [LG WM4000HWA], (2) an air fryer [Ninja AF101 (4-quart)], (3) a 55-inch TV [TCL 55QM6K], (4) a robot vacuum [Roborock Q7 M5+]. Label them as snapshots with their timestamps so the demo works even if the quota is used up. Any sources attached to demo cards must be real, inspectable URLs I have actually checked, or clearly labeled sample data. Never invent a publisher, review, or quote.
- Development and tests use MockProvider only and never call the live API.
- Never spend a live API request during development without telling me first.

## 1. Product principles
- Provenance over opinion: every claim on a card (spec, pro, con, "best for") must link to a source the user can inspect. No unsourced claims.
- No affiliate links, no sponsored placement, no ads.
- Few finalists, not many: 2-3 finalists per card. The tool helps narrow, not expand.
- Differences over features: the comparison highlights what actually distinguishes the finalists for this buyer, not a spec dump.
- Honest uncertainty: when sources conflict or data is thin or stale, say so on the card instead of smoothing it over.
- Friendly and lightly funny in interface chrome, plain and precise in research content (see 7.4). No hype words in claims.

## 2. Users
Primary user: a person buying a 100-1,500 household item (an appliance, electronics, or home good) who is overwhelmed by conflicting reviews and too many open tabs, and wants a short, trustworthy list instead of another "top 10" article.
Typical session: returns several times over days or weeks as they research and wait for a good price.
Devices: mobile-first, but fully usable on desktop.
Accounts: none for v1. Data is stored per browser/session. If you see a problem with this on a serverless host, flag it in your plan instead of adding a login.

## 3. Core concept: the Purchase Card
Each card has these sections:

A. Header
- Name of the thing being shopped for (e.g. "Front-load washer"), category, status (Researching / Narrowed / Waiting for price / Bought / Dropped), created and updated dates.

B. Requirements ("what I need")
- User-editable list of must-haves, nice-to-haves, deal-breakers, budget range, optional deadline, and context (e.g. "small apartment, 27-inch doorway").
- These sit next to the comparison and frame how finalists are evaluated.

C. Sources (the research trail)
- Sources the user adds manually: title, publisher, URL, date accessed, source type (independent lab test / long-term review / owner forum / manufacturer spec sheet / retailer listing / other), and a note on what was taken from it.
- Each source can be marked trusted / unsure / ignore.

D. Finalists (2-3 max)
- For each: product name, model number, image [if available from the price provider], key attributes, short "why it's here", sourced pros and cons, and links to the sources backing each point.
- Attributes are flexible per category, not a fixed spec table: a washer has capacity and noise, a TV has panel type and refresh rate, an air fryer has capacity, wattage, and basket type. Let each card define its own comparison attributes.
- Enforce the 2-3 limit in the UI; adding a fourth requires removing one. Removed candidates go to a "Considered and dropped" list with a reason.

E. "What makes them different"
- A compact comparison of only the attributes that actually differ between finalists and matter for the user's requirements. Same attributes, same units. Each cell links to its source.
- A short plain-language note per difference (e.g. "Quieter, but the repair record is worse"), labeled as a summary of sources rather than an authoritative ruling.

F. Today's price at each store
- Price source: aggregator API behind a provider interface (see 6.3), plus manual entry as a fallback. Every price shows retailer, listing title, condition, timestamp, and whether shipping is included.
- Per finalist: verified-match offers from multiple retailers where available, lowest price, and a user-set target price.
- Price history from stored observations (small chart, lowest seen). It will be sparse at first; say so rather than faking a trend.
- Label stale data clearly. Never display a price without its timestamp.

G. Shareable plain-text summary
- A generated, copy-to-clipboard plain-text summary designed to be pasted into an SMS or chat app. No markdown, no tables, no special formatting. Target length: under 600 characters.
- Contents: what I'm buying, the 2-3 finalists, the one or two key differences, today's price and where (with the timestamp), my current leaning [only if the user set it], and a link to the card [only if sharing is enabled].
- Generated from card data using plain templates (no LLM needed); the user can edit before copying.
- Example of the desired style (illustrative only; do not present these as real products, prices, or findings):
  "Washer shortlist: LG WM4000 (899atBestBuy)vsSpeedQueenFF7(1,299 at Lowe's). LG is quieter and cheaper; Speed Queen has a much better repair record. Leaning LG unless the repair data worries you. Prices checked today 2:10pm."
- The summary never uses mascot language or humor.

H. Notes and decision log
- Free-form notes plus a timestamped log of status changes, finalist swaps, and price refreshes.

## 4. Key user flows for v1
1. Start a card from a typed description, confirm the identified product from 2-3 candidates, then set requirements and budget. The card is created with offers prefilled from the aggregator.
2. Add and annotate sources manually.
3. Add up to 3 finalists and attach source-backed pros/cons.
4. See the differences view update automatically.
5. See today's price at each store (verified matches only, with a "possible matches" group for the rest), price history, and a target price. Add or correct offers manually when the product isn't found or a match is wrong.
6. Generate and copy the plain-text summary.
7. Mark as bought (price paid, store, date) or dropped.
Stretch (only if time allows, in this order): dashboard of all cards with status and best current price; in-app price-target indicator; photo upload.

## 5. Out of scope for v1
- Social features, public profiles, user-written reviews.
- Affiliate or referral links of any kind.
- A general-purpose product search engine or catalog.
- Building our own retailer scraper (use the aggregator and manual entry).
- Scheduled or real-time price tracking, email, or push notifications.
- A numeric quality score or a combined "best overall" ranking.
- Automatic source discovery.

## 6. Technical requirements

### 6.1 Stack and infrastructure
- Stack: Next.js with TypeScript, Tailwind CSS.
- Database: SQLite for local development. Deployment target is Vercel's free tier, which does not reliably persist SQLite files, so production needs a free hosted database. Use a data-access layer or ORM (e.g. Drizzle or Prisma) so the same schema works locally and in production. Evaluate Turso (SQLite-compatible), Neon, and Supabase free tiers, read their CURRENT free-tier limits and terms, and recommend one to me before building the production setup. Do not start paid trials or enter payment details.
- Hosting: Vercel free (Hobby) tier. Confirm that a class project fits its current terms and tell me about any limits that affect us (function time limits, bandwidth).
- Auth: none for v1 unless I say otherwise.
- Secrets: all API keys in environment variables, never committed, never exposed to the client. All calls to the price provider and any LLM happen server-side only. Provide a .env.example and document how to set variables in Vercel.
- No background job system. Refreshes happen only through user-triggered, rate-limited server endpoints.

### 6.2 Intake: typed text becomes a confirmed product
The front door of the app is a single input where the user types what they want to buy. Photo upload is a stretch feature, off by default.
- Text path: normalize the typed query into structured candidates (category, brand, likely model name/number, up to 3 candidate products). Default to simple rule-based parsing plus the price provider's own results as candidates. An optional free LLM tier (e.g. Gemini's free tier) may be added only after you check current limits and I approve.
- Photo path (stretch, behind a feature flag, hidden in the UI unless enabled): requires a free vision-capable model. If none is available at no cost, do not build it. If built: send images server-side, request structured JSON (category, brand, likely model, visible text, confidence, up to 3 candidates), never guess a model number that isn't visible or confirmed (return "unknown"), validate type and size (5 MB limit), strip EXIF/location data, discard the image after identification, and tell the user so.
- Barcode/GTIN or model-plate text, if available, takes priority over names in all later matching.
- Confirmation step (required): show up to 3 candidates with the evidence behind each. The user picks one, edits the query, or enters the product manually. Do NOT call the price API until the user confirms (searches are scarce).
- Failure modes: no usable results or low confidence must produce a clear "I'm not sure, help me narrow it" state, never a confident wrong answer.

### 6.3 Price data: aggregator API layer
Primary provider for v1: SerpApi free plan (google_shopping engine). Also evaluate Bright Data's free tier as a possible alternative or fallback. Before implementing, read each provider's current docs and terms and report to me: free-tier limits, rate limits, fields returned (price, retailer, shipping, in-stock, condition, GTIN, product link, sponsored flag), and what the terms say about storing and redisplaying results and building price history. Stop and ask me if the terms look incompatible with storing results or with a class project demo.

Architecture requirements:
- Provider abstraction: put the aggregator behind an interface (e.g. PriceProvider with search(query|gtin) -> Offer[]). Include a ManualEntryProvider (user types a price and URL) as a first-class provider, a SnapshotProvider that replays saved real responses for the demo cards, and a MockProvider with fixtures for development and tests.
- Normalization: convert every response into one internal Offer shape: retailer, listing title, price, currency, shipping cost [if known], in-stock status, condition (new / refurbished / used / open-box), seller type (retailer / third-party marketplace seller), product URL, GTIN or model number [if present], is_sponsored, fetched_at, provider.
- Filtering defaults: new condition only unless the user opts in to refurbished or used; flag third-party marketplace sellers; exclude or clearly label sponsored placements, and never present a sponsored result as "best price" because of its placement.
- Match verification: compare returned listings to the confirmed product (model number or GTIN first, title similarity second). Shopping search results can include unrelated or wrong products in top positions, so listings that don't clearly match go to a "possible matches, please verify" group, not into the price comparison. Always show the listing title next to each price.
- Price comparison: "lowest price" uses price plus known shipping, and says when shipping is unknown. Show retailer, timestamp, and listing link for every price.
- Storage: save every observation as a PriceObservation row (offer fields + fetched_at + provider), not just the latest, so the app builds its own history.
- Caching and cost control: never call the provider on page views. Cache results with a TTL of 24 hours and serve cached data without spending quota. Manual "refresh now" limited to 2 per card per day. Global monthly request cap of 200 with a hard stop, a visible warning at 80%, and a clear user-facing message when it's hit, showing the last saved price and its timestamp. Track usage in a ProviderUsage table. Serverless hosting can't rely on in-memory counters, so keep the cap and cache in the database.
- Failure handling: on timeout, rate limit, quota exhaustion, or empty response, show "couldn't check" plus the time of the last successful check. Never present stale data as current. Use limited retries with backoff, and do not retry quota or auth errors.
- URL-paste fetching is NOT in v1. If a product isn't found, the user enters the price and link manually.
- Every observation records its provider so any price can be audited back to its source.

### 6.4 "Best quality" research layer
No price API provides quality. Quality claims come only from sources the user can inspect.
- v1: the user adds sources manually. No auto-discovery.
- Optional, only if a free LLM is approved and time allows: the user pastes source text, and an LLM extracts attributes/pros/cons from that pasted text only. Each extracted claim attaches to its source and, where possible, the passage it came from; output is labeled AI-generated; gaps are reported as "not found in sources" instead of filled from model memory.
- No single numeric quality score and no combined "best overall" ranking. Show price alongside sourced findings and let the user weigh them. A one-line "leaning" is shown only if the user sets it.
- When sources conflict or are thin, say so on the card.

### 6.5 Data model
Propose a schema before implementing, covering at least: Card, Requirement, IntakeRequest (raw text, normalized output, user-confirmed product), Product (brand, model, GTIN, category), Source, Finalist, FinalistAttribute and FinalistClaim (with source link and optional quoted passage), Retailer, PriceObservation (all Offer fields), LogEntry, ProviderUsage (request counts per provider per day). Add User and Alert only if auth or alerts are built. Show it to me for approval first.

### 6.6 Notifications
In-app only and stretch. If built: when a verified, non-sponsored offer's total price is at or below the user's target after a manual refresh, show an indicator on the card and dashboard. No email or push.

### 6.7 Cross-cutting requirements
- Accessibility: WCAG AA, keyboard navigable, mobile-friendly.
- Performance: card pages load fast with no layout shift when prices refresh; price checks never block page loads.
- Privacy: shopping lists are personal. Don't sell or share data. Third parties receiving user data are limited to the price provider (and any approved LLM provider). No third-party analytics. Include a way to delete a card and its data.
- Security: rate-limit the search and refresh endpoints (they consume scarce quota); validate all inputs; never expose API keys to the browser.
- Observability: log every external call (provider, latency, status, request count against the cap) without logging secrets.
- Testing: unit tests for offer normalization, match verification, sponsored/condition filtering, shipping-aware lowest-price logic, staleness logic, cache/cap enforcement, and the plain-text summary (length limit, plain-text-only output). Integration tests use MockProvider and recorded fixtures. No test may hit a live or quota-limited API.

## 7. Design direction and brand

The product name is Shortlist. Tagline: "Big decisions. Short lists." (Alternative, optional for footer or meta description only: "Find the deal. Skip the spiel.") The spoken jingle is for other media; do not implement audio.

### 7.1 Brand assets
- Brand files are in /brand: primary logo, secondary (stacked) logo, icon, app icon, and the Scout mascot, plus the reference PDF Shortlist_Brand_and_App_Messages.pdf. Use the provided files as-is; do not redraw or approximate the logo or mascot in code. If a needed file is missing or low quality, tell me instead of substituting.
- Use the primary logo in the header, the icon where space is tight (mobile header), and the app icon to generate favicon and home-screen icons.
- Scout (the shopping-bag mascot with the clay-colored bandana) appears only in friendly, low-stakes places: empty states, the 404 page, and loading states. Never next to prices, sources, finalist comparisons, or the plain-text summary.

### 7.2 Color palette (define as design tokens / Tailwind theme values; no hard-coded hex elsewhere)
- Deep green #1F6F5C: primary brand color, primary buttons, links, heading accents
- Clay #A85A2B: accent, used sparingly (highlights, the "?" on 404, secondary emphasis)
- Warm white #FBFAF8: page background
- Soft beige #F2EFE9: cards, panels, secondary surfaces
- Charcoal #1B1D1F: primary text
- Muted gray #656B72: secondary text, borders, metadata
Verify WCAG AA contrast for every text/background pairing actually used (e.g. clay text on warm white, muted gray on beige) and adjust usage, not the brand colors, where a pairing fails. Do not use color alone to convey status.

### 7.3 Typography and layout
- Fonts: Nunito for headings (rounded and friendly, matching the logo's feel), Inter for body. Free fonts only, loaded in a way that works on Vercel's free tier.
- Visual feel: friendly, uncluttered, lots of whitespace, rounded corners, closer to a helpful notebook than a shopping site. Warm white backgrounds with soft beige cards.
- Avoid resembling: affiliate review sites, coupon sites, loud sale-banner layouts.
- Provenance should feel native: source chips or footnote markers beside every claim, with hover/tap to see the source.

### 7.4 Voice: two registers
- Interface chrome (loading, empty, error, 404 states): friendly, lightly funny, as in the copy deck below.
- Research content (claims, sources, differences, prices, plain-text summary, anything where accuracy matters): plain, precise, no jokes, no hype words. The text-message summary never uses mascot language or humor.

### 7.5 Copy deck (use these strings exactly; store them in ONE central file, e.g. /lib/copy.ts, not scattered through components)

Loading messages (rotate randomly; show only while something is actually loading):
1. Good things come to those who compare.
2. Giving your browser tabs a well-deserved break…
3. Separating the contenders from the pretenders…
4. Your wallet has entered the chat.
5. Less scrolling, more finding…
6. The shortlist is getting shorter…
7. Because twenty open tabs is not a shopping strategy.
8. Getting the details ready. No detective work required.

Empty states (title / body):
- No products yet / Your shortlist is looking a little too short. Add a product to get started!
- No price found / This price is playing hide-and-seek. Check the retailer directly for its latest price.
- No search results / Well, that's awkward. Try a different search.
- No products to compare / It takes two to compare. Add another product!
- Sale information unavailable / The deal is still a mystery. We don't have enough information to verify this discount.

Error states (title / body):
- Connection error / Looks like the internet needs a coffee break. Check your connection and try again.
- Price update failed / We couldn't refresh this price. Give it another try or check the retailer directly.
- Unexpected error / Oops! That wasn't on our shortlist. Please try again.
- Invalid input / Something doesn't look quite right. Double-check what you entered.
- Page failed to load / A little hiccup on our end. Try refreshing the page.
- Retailer data unavailable / This retailer isn't sharing its price with us. You can still visit its website directly.

404 page: Scout-style illustration (the confused bag over a large "404" with a clay "?"), heading "Well, that didn't make the list.", body "We couldn't find the page you're looking for. Even good shoppers get lost sometimes.", deep green button "Back to Shortlist".

### 7.6 Where each message maps in the app
- No products yet: card list or dashboard with no cards.
- No price found: a finalist with no verified-match offers.
- No search results: the intake search returns nothing usable.
- No products to compare: the differences view with fewer than 2 finalists.
- Sale information unavailable: any listing that shows a "was"/discount price we cannot verify. Never display an unverified discount as a fact.
- Price update failed: a manual refresh errors out. Show the time of the last successful check beneath it.
- Retailer data unavailable: the provider returned nothing for a specific retailer.
- Connection error, Page failed to load, Unexpected error, Invalid input: standard network, render, server, and validation failures.
- App-specific states not covered by the deck: draft messages in the same voice and list them for my approval before using them: (a) monthly search cap reached / live checks paused, showing the last saved price and timestamp; (b) viewing a saved demo snapshot; (c) "possible matches, please verify" group; (d) stale price warning.
- Never let a joke replace necessary information: a failed price check must still say when the last successful check was and offer a manual path (check the retailer, enter a price manually).

### 7.7 Other
- Empty states guide the user step by step through building a card.
- Mobile-first layout, fully usable on desktop.

## 8. How I want you to work
- Plan first, then build in small milestones, running the app and tests after each and summarizing what works and what doesn't:
  (1) data model + skeleton, with brand tokens, fonts, logo, and the central copy file
  (2) text intake: typed query to confirmed product
  (3) PriceProvider interface + MockProvider + ManualEntryProvider + SnapshotProvider
  (4) card CRUD with manual sources, flexible finalist attributes, and requirements
  (5) real SerpApi integration with caching, monthly cap, usage tracking, and price history; PAUSE before this milestone and show me the provider's terms and free-tier limits
  (6) differences view
  (7) plain-text summary
  (8) production database setup and Vercel deployment; PAUSE before this milestone and recommend the free hosted database for my approval
  (9) polish, accessibility, 404 and error states, README
  (10) stretch, in order: dashboard, in-app target-price indicator, photo upload
- Record the 4 demo snapshots (washer, air fryer, 55-inch TV, robot vacuum) only after I give you the exact brand and model for each. Tell me how many live searches that will use before you run them.
- Keep a README with setup steps, environment variables, how the search cap works, how to regenerate demo snapshots, how to deploy to Vercel, and a "decisions made" log.
- Ask me before any decision that affects data sources, legal exposure, or cost.
- If a requirement here conflicts with another, flag it rather than silently picking one.

## 9. Definition of done for v1
A deployed, working app where a user can type what they want to buy, confirm the product, get a card with timestamped prices from multiple stores (live within the monthly cap, or from clearly labeled snapshots), add sourced research manually, narrow to 2-3 finalists, see what differs between them, and copy a clean plain-text summary to send to someone, all without an ad or affiliate link and without spending any money.
