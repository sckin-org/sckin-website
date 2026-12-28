# SCKIN Website — Requirements & Content Checklist

> Living document and **single source of truth for status**. Work page by page.
> **Loop per page:** draft content → paste into Claude Code → it writes
> `content/<page>.md` → commit → tick it off → check on `localhost:3000`.
>
> **Document hierarchy (settled 2026-07-22):** this Checklist is the source of
> truth. `sckin-master-doc-v3_1.md` is **retired** as a decision document — its
> copy has been transcribed into `content/*.md`, so the repo is now the content
> source; keep the file in the repo as historical reference only.
> `sckin-design-spec-phase1.md` is the **design annex** (tokens, layout, and
> visual decisions); where it conflicts with this document, this document wins,
> and the conflict should be fixed in the annex.

---

## Decisions locked

| Decision | Resolution |
|---|---|
| **Stack** | Next.js · **Vercel (Pro)** · GitHub · markdown + frontmatter |
| **Design system** | Locked 2026-07-22 via Claude Design (annex: `sckin-design-spec-phase1.md`). Inter throughout · red `#8A1626` ramp (**revised 2026-07-22** from `#C41E3A` at import review — Zacharie approved the darker red the delivered ramp was anchored on; 9.5:1 on white; correct the token files' fabricated 2026-07-21 approval `$note` to this real provenance) · mobile-first (390px) · two-tone hero, no hero image · minimal-typographic (no photography on Home) · token handoff = CSS custom properties + `tokens.json`; every value must trace to a token |
| **Stripe** | SCKIN account → Chase nonprofit account. **Apply for 501(c)(3) rate** (2.2% + 30¢ vs 2.9% + 30¢ — not automatic) |
| **Donate defaults** | **One-time is the default** (flipped from recurring-first 2026-07-22), $25 pre-selected. Presets are frequency-dependent: one-time $25/$50/$100 · monthly $10/$20/$50 ($20 pre-selected when toggled). Monthly carries a "most impactful" tag. Existing lookup keys (`once_25/50/100`, `monthly_10/20/50`) already match — **no catalog reseed needed**. Optional "Add a note" field → Stripe metadata (to build). Homepage donate band and `/donate` share the same component + defaults |
| **Navigation** | Locked 2026-07-22: **About us ▾** (SCKIN · Our Founder · Board · Collaborators · Friends) · **SickleCellPedia** · **For Clinicians** (label for `/sicklecellpedia-pro`) · **Responsible AI** · **Impact ▾** (Impact · Publications) · **Resources ▾** (Books · Articles · Clinical Trials · Educational Material · Who's Who — added 2026-10-28; Books is live, Articles went live 2026-10-29, the other three are non-link "Coming soon" entries, see History) · **News ▾** (Latest News · Blog · Events — Events added 2026-09-04, see History) · **Donate** (red button, only red element in nav). Reserved slot for future language toggle. Contact stays out of nav (footer-linked). Impact ▾ goes live only when `/impact` has real numbers; until then Publications is the dropdown's only live entry |
| **Publications placement** | Nav: under **Impact ▾**. Route stays **`/publications`** (no URL move — avoids redirect churn; reverses only the nav placement, not commit `a294044`) |
| **Hypothesis** | Full text lives on **`/mission` only**; Home's Mission section carries a one-line distillation + "Our mission →" link (no duplicated full copy) |
| **Pro leads** | Native on-site form → Google Sheet via **Workload Identity Federation API route** *(supersedes Apps Script per master doc v3.1 — switched to a service-account key 2026-07-20, `9aa2577`; switched again to keyless WIF 2026-07-23 — no service-account JSON key ever exists, see Technical setup)* |
| **Contact** | Native on-site form → Google Sheet (same pattern; email notification needs a new home — see Technical setup) |
| **Language** | English at launch; `/[locale]/` routing built in, `en` unprefixed |
| **News taxonomy** | **Not a content decision.** The content pipeline owns classification and normalization. **Revised 2026-12-28:** the site reads approved stories from the pipeline's website API and shows their labels and tags; no filters for now, see History |
| **Testimonial consent** | Handled personally, no tech guardrail |
| **Site search** | Deferred to phase 2 |
| **FAQ page** | None — folded into Responsible AI / SickleCellPedia / Donate |

**Guardrail:** keep everything vanilla Next.js so core functionality stays portable —
avoid Vercel-*proprietary* primitives (e.g. Vercel-managed storage/KV, Vercel Cron)
where a standard Next.js equivalent exists. Standard Next.js `middleware.ts` is a
framework feature, not a Vercel product, and is explicitly allowed — it powers the
i18n locale routing. *(The design annex's stricter "no Vercel-proprietary features"
wording is superseded by this paragraph — relaxed per the 2026-07-16 hosting
decision; design tokens ship vendor-neutral regardless.)*

---

## Remaining blockers

- [ ] **Testimonials** — start the asks NOW (longest lead time; depends on other people replying)
  - [ ] Community: patients / caregivers / parents
  - [ ] Clinical: Dr. Hsu · Prof. Bartolucci · Dr. Thomas
- [ ] **Impact numbers** — conversations · countries reached · questions answered · channel split *(gates the Impact ▾ nav item going live)*
- [ ] **GBD figure verification** — confirm the homepage impact-band stats (7.7M · 500K+ · ~80%) against Global Burden of Disease 2021, The Lancet Haematology, before ship
- [ ] **France / 54 years** — confirm source (54 traces to a 2019 *US* study in available sources)
- [x] **"Friends of SCKIN"** — define what this section actually is *(defined 2026-09-04: people and organizations across the sickle cell community who use SCKIN's tools in their own work — a card on `/about#friends` plus a story page at `/friends/<slug>`; first friend Leyla Hamidou, ONG DES, Niger — see History)*
- [ ] **Board bios** — Maimouna Phelan, Bill Phelan (no bio links on current site)

---

## Technical setup (not content — run in parallel)

- [x] **Run the i18n + News filters + Forms prompt in Claude Code** *(done — `middleware.ts` + `src/lib/i18n.ts`, `NewsBrowser` + `getNewsFacets`, `/api/contact` + `/api/pro-lead` → `src/lib/sheets.ts`)*
- [x] **Connect Vercel to the repo → staging URL** *(done — see Step 1 record below)*
- [ ] Create a Google Cloud project + **service account with NO key downloaded** *(forms backend switched from a service-account JSON key to keyless Workload Identity Federation 2026-07-23 — the SA still exists, only for the email that the Sheet gets shared with; it's impersonated at request time via short-lived tokens, never a stored private key)*
- [ ] Enable the **Google Sheets API**, **IAM Service Account Credentials API**, and **IAM Credentials API** on that project
- [ ] Enable **OIDC Federation** for the Vercel project *(Project → Settings → Security; this makes Vercel issue `VERCEL_OIDC_TOKEN` / serve tokens via `@vercel/oidc`)*
- [ ] Create a **Workload Identity Pool + OIDC provider** trusting Vercel's issuer (`https://oidc.vercel.com/[team-slug]`), with an **attribute condition scoped to this exact Vercel project + environment** *(critical — without it, any project in the Vercel team could impersonate the SA; subject claim shape is `owner:[team]:project:[name]:environment:[env]`)*
- [ ] Grant the pool's principal `roles/iam.workloadIdentityUser` on the service account *(this is what lets the WIF exchange impersonate the SA — no other IAM role needed on the SA or project)*
- [ ] Create the contacts Google Sheet — **one combined first tab**, header row `id · created_at · source · full_name · email · is_healthcare_professional · role · country · city_region · notes · consent · locale · status` — and **share it with the service-account email** *(sources: `pro_interest` · `newsletter` · `contact`; dedupe on email+source; schema is the AWS-migration superset from master doc v3.1)*
- [ ] Add `GCP_PROJECT_NUMBER`, `GCP_WORKLOAD_IDENTITY_POOL_ID`, `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID`, `GCP_SERVICE_ACCOUNT_EMAIL`, `SHEETS_SPREADSHEET_ID` to Vercel env vars *(read in `src/lib/sheets.ts`; **none of these are secret** — there's no private key in this flow, unlike the retired `GOOGLE_SERVICE_ACCOUNT_KEY`; unset ⇒ routes log the miss and acknowledge without persisting, forms show success; `.env.example` couldn't be updated — `.env*` is permission-blocked)*
- [ ] Re-home the contact-form email notification *(the retired Apps Script webhook emailed contact@sckin.org per message; TODO in `src/app/api/contact/route.ts` — e.g. a Sheets-driven Apps Script trigger or an email API)*
- [ ] Create Stripe account + apply for nonprofit rate
- [ ] Plan donation receipts *(US donors need written acknowledgment above $250)*

---

## WhatsApp integration (SickleCellPedia → FlowBridge → Meta)

*SickleCellPedia runs in Voiceflow and reaches WhatsApp via FlowBridge. Replies had stopped: the Meta app lost its WhatsApp webhook subscription and reverted to "unpublished," so Meta stopped delivering inbound messages. The app cannot go Live until the blockers below clear.*

**Meta app:** "Sickle Cell Information App" (App ID `1000244904758270`) · WhatsApp number `+1 555-751-3738`

**Fixes already done**
- [x] Voiceflow routing corrected — FlowBridge uses the WhatsApp clone's Dialog Manager API token
- [x] Meta app: WhatsApp use case re-added; webhook reconfigured + verified (callback `https://sckin.flowbridge.app/api/webhooks/whatsapp/1`, verify token stored in FlowBridge); `messages` field subscribed
- [x] Business payment method added in WhatsApp Manager
- [x] FlowBridge webhook endpoint confirmed healthy

**Remaining Meta blockers** — *"ineligible for submission" until all three clear*
- [ ] App icon — exactly 1024×1024 px, square, PNG/JPG (RGB), <5 MB *(compliant icon being prepared separately)*
- [ ] Privacy Policy URL — replace the rejected Google Docs link with the hosted `/privacy` page *(see Legal, §13)*
- [ ] Terms of Service URL — replace the Google Docs link with the hosted `/terms` page
- [ ] Category = **Education** — save so the requirement clears

**Publish steps** — *after the pages + icon exist*
- [ ] Enter the hosted Privacy Policy + Terms of Service URLs in Meta → Basic Settings
- [ ] Upload the 1024×1024 icon; confirm Category = Education; save
- [ ] When the "ineligible for submission" banner clears → publish the app (set to Live)
- [ ] *(Business Verification already complete. "Access verification / Tech Provider" is a separate multi-day review — not required for this single first-party bot; skip it.)*

**Final acceptance test** — *after the app is Live*
- [ ] Send a fresh WhatsApp message to `+1 555-751-3738` and confirm: reply comes from the WhatsApp clone (references `sckin.org/whatsapp` terms) · four-language welcome appears (English, French, Hindi, Arabic) · welcome does **not** repeat on a second message (`welcome_shown` gating works)

**Risks to watch**
- [ ] Both the Privacy Policy and ToS URLs in Meta must be swapped away from Google Docs links — Meta re-validates periodically and rejects Docs links
- [ ] Keep the WhatsApp payment method valid — an unpaid/invalid method can suppress outbound messages

---

## Donations (Stripe)

Integrated 2026-07-17 — see `docs/stripe-donations.md` for full setup and go-live steps.
**Defaults revised 2026-07-22** (design reconciliation): one-time-first replaces recurring-first.

- **One-time-first donate flow** — default frequency is **One-time with $25 pre-selected**; toggling to Monthly shows $10/$20/$50 with $20 pre-selected and a "most impactful" tag; presets are frequency-dependent (one-time thresholds deliberately higher); custom amounts supported ($1–$25,000). Homepage donate band and `/donate` share the same component and defaults.
- **Stripe Checkout integration** — `POST /api/checkout` creates a Checkout Session (`subscription` mode for monthly, `payment` for one-time) and redirects to Stripe-hosted checkout; success returns to `/donate/success` with tax-receipt language (EIN 33-1763512).
- **Webhook receipts** — signature-verified `/api/webhooks/stripe` handles `checkout.session.completed`, `invoice.paid` (renewals only, no double receipts), and `invoice.payment_failed`; IRS-compliant acknowledgment text is ready in `src/lib/donations.ts`, Kit email send still TODO.
- **Lookup-key price resolution** — suggested tiers resolve catalog prices by lookup key (`monthly_10/20/50`, `once_25/50/100`), seeded idempotently by `scripts/stripe-seed.mjs`. **Unchanged by the 2026-07-22 default flip — no reseed needed.**
- **Test/live parity** — same code and env-var names in both modes; go-live is re-running the seed script with the live key and swapping key values in Vercel.

**Status (2026-07-17, revised 2026-07-22)** — live in TEST MODE end to end:
- [x] Code integrated, typecheck + production build passing, committed (`3ff1ca4`) and deployed to Vercel production
- [x] Test catalog seeded (product + 6 lookup-key prices)
- [x] Local e2e verified: all three checkout shapes return Checkout URLs; webhook signature verification passed via `stripe listen` + `stripe trigger`
- [x] All three env vars in Vercel (Preview + Production): `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
- [x] Test-mode webhook endpoint created (`we_1TuMqKBzu5I6XlHdtYgUqbaH` → `https://sckin-website.vercel.app/api/webhooks/stripe`) via `scripts/stripe-webhook-setup.mjs`, which pipes the signing secret straight into `vercel env add` without displaying it — reuse it at go-live
- [x] Production smoke test: `/api/checkout` returns Checkout URLs; webhook rejects forged signatures (400)
- [x] **Flip the default frequency to one-time ($25 pre-selected) in the donate component** — decision 2026-07-22; monthly keeps $20 pre-selected when toggled *(shipped 2026-07-26 in the shared `DonateWidget`, Phase 5 PR 2)*
- [x] **"Add a note (optional)" field** — collapsed single-line input; value → Checkout Session `metadata`; surfaces in the Stripe dashboard for Matt *(shipped 2026-07-26 — also stamped onto payment-intent/subscription metadata so it shows on the payment itself)*
- [ ] One full test-card donation on production (`4242 4242 4242 4242`) + confirm `[donation] checkout completed` in Vercel function logs
- [ ] After domain cutover: update the webhook endpoint URL to `www.sckin.org` (Stripe dashboard, secret unchanged) or rerun the setup script with `WEBHOOK_URL=...`
- [ ] Enable Customer portal (Stripe dashboard → Settings → Billing) for recurring-donor self-serve
- [ ] Kit acknowledgment-email wiring (TODOs in webhook route; copy ready in `src/lib/donations.ts`)
- [ ] Go-live (after Stripe account review): reseed with live key, swap key values in Vercel, live webhook endpoint, $1 verify-and-refund

---

## Design (Phase 2) — locked 2026-07-22

Annex: `sckin-design-spec-phase1.md` (amended to match the resolutions in this
document). Comps exist at 390px and 1440px in Claude Design.

- [x] Reference decomposition (Red Cross structure · Apple execution) + 4-round preference elicitation
- [x] Hero: two-tone stacked headline (black + red "universally accessible."), 501(c)(3) overline, primary CTA **Try SickleCellPedia**, text link **Our mission →**; no hero image; capped at 72px on desktop
- [x] Homepage flow: Hero → Mission → Products (2 cards) → Impact band (red) → News → Donate band (red) → Footer
- [x] Impact band content: 7.7M · 500K+ · ~80% · **+5 yrs (OUR GOAL treatment)**, GBD 2021 citation *(figures pending verification — see Remaining blockers)*
- [x] Donate band copy (child-mortality lead) + Stripe trust line; impact-equivalence placeholders clearly marked pending unit costs
- [x] Footer: brand + Kit newsletter signup · Explore + Support link groups · legal bar (© · 501(c)(3) · EIN · Privacy · Terms)
- [x] Product cards: SickleCellPedia one-liner · Pro one-liner with IN DEVELOPMENT tag + Register interest → `#register`
- [x] ~~Design revision needed: donate band presets must be frequency-dependent~~ **resolved in the imported comps** — verified 2026-07-26: `Homepage.dc.html` (`685c4b4`) swaps the preset row with the toggle (one-time $25/$50/$100, $25 default · monthly $10/$20/$50, $20 when toggled), Monthly carries the "most impactful" tag, plus custom amount + collapsed note field
- [x] ~~Design revision needed: nav must match the locked set~~ **resolved in the imported comps** — verified 2026-07-26: the 1440px comp (`685c4b4`) shows About us ▾ · SickleCellPedia · For Clinicians · Responsible AI · Impact ▾ · News ▾ · reserved language-toggle slot · red Donate; 390px keeps hamburger + Donate. *Dropdown contents aren't modeled in the static comp — implement them from the locked set (About anchors · Impact/Publications · Latest News/Blog)*
- [x] Token exports: CSS custom properties file + `tokens.json`, full red ramp + neutrals, AA-safe red stop marked for small text on white *(verified 2026-07-26: `src/styles/tokens.css` + `docs/design/tokens.json` in-repo since `685c4b4` — red-50→900 + gray-0→900 ramps, `--red-500` `#8A1626` annotated 9.5:1 on white, AA/AAA-safe for all text sizes; not yet wired into the app — that's Phase 5)*
- [x] ~~Remaining component designs so the set is complete: Publications entries · News cards/filters · Pro lead form · legal-page template~~ **descoped as Phase 5 blockers 2026-07-26** — resolved per component: **legal-page template** needs no design task (the generic tokenized page template *is* the design; realized when Phase 5 restyles `LegalDocument.tsx`) · **Publications entries** fold into Phase 5 (typographic list item — title · authors · venue · date · link — fully determined by the frozen tokens) · **Pro lead form** derives during Phase 5 from the donate-band comp's form patterns + the token file's form vocabulary (`--border-input*` · error states · chips · segments); optional single Claude Design turn in the existing project if a comp is wanted first · **Responsible AI page** unchanged (deferred per 2026-07-22) — all reviewed on staging per the waived-gate loop
- [ ] News filters design *(cards shipped 2026-12-28 on the existing card style; filters and search are out of scope for now)* — originally: **deferred until the DAG taxonomy (`topics`/`geographies` frontmatter) + seed posts exist** (~Sept 2026 classifier launch), so the filter UI is designed against real data rather than a speculative taxonomy
- [x] ~~Pre-implementation stakeholder gate~~ **waived 2026-07-22** — Wunmi + Lewis give feedback on the published staging site instead (post-launch loop; token architecture makes revisions a token swap). **Tokens are frozen as of 2026-07-22** (with the `#8A1626` red revision + `$note` provenance correction)

---

## Pages

### 1. Home — `/` ◐ *(redesign supersedes the v3.1 build)*
v3.1 build committed `e8e3036` is **superseded by the locked design** (see Design
section). To carry over deliberately, not silently drop: hypothesis → one-line
distillation in the Mission section (full text on `/mission`) · Sickle Cell News
tool card → **News section intro carries the product framing** (2026-07-22:
Products stays two cards; News is introduced as the AI-curated service — e.g.
"AI-curated research and community updates from around the world" — with the
Sept 2026 badge where relevant, linking to `/news` for the full classifier
explanation) · WhatsApp QR → lives on
`/sicklecellpedia` · email signup → footer (already wired to `/api/newsletter`).
Dropped by design: hero image, tool images, three-tool layout.

- [x] Copy exists (hero, mission, product one-liners, impact stats, donate band, news headlines)
- [x] Rebuild `/` to the locked design once tokens freeze (Phase 5) *(shipped 2026-07-26, PR #12 — content/home.md rewritten to the locked section shape)*
- [x] One-line hypothesis distillation for the Mission section (derive from `/mission`) *(shipped 2026-07-26 — "We believe the information gap drives the life-expectancy gap. Close the first, and the second begins to close.")*
- [ ] 1 testimonial *(slot in Mission or Donate band — blocked on testimonial asks)*
- [ ] {PENDING} "Sickle Cell News" name confirm

### 2. Mission — `/mission` ✅
*Committed `36fb373`, live on staging. Short page — done.*
**2026-07-22:** full hypothesis text lives here (Home carries only a one-line distillation).

- [x] Mission statement *(verbatim: "Our mission is to make useful and reliable information about sickle cell disease universally accessible." — Home's Mission section headline uses the same verbatim statement)*
- [x] Vision — the future state SCKIN is working toward
- [x] Hypothesis
- [x] Use case — Patient *(Danielle, Houston — hydroxyurea prep)*
- [x] Use case — Caregiver *(Amina, Dakar — the 2 a.m. fever)*
- [x] Use case — Clinician / under-resourced HCP *(Dr. Okonkwo, Nigeria — delivered as one combined scenario)*
- [x] Use case — Newly diagnosed family *(Claire & Thomas, Paris — added beyond the original list)*
- [x] Closing statement + CTAs *(Try SickleCellPedia · Support our work)*
- [x] → Paste to Claude Code

### 3. SickleCellPedia — `/sicklecellpedia` ✅
*Mostly migration. Quick win. Reworked 2026-07-20 (`fe63413`): the site-wide launcher + auto-open became an always-open INLINE embed on the page (Voiceflow `embedded` render mode, same web project ID — no corner launcher anywhere now, resolving the master doc's global-vs-page open item as page-only pending Zacharie's confirmation); v3.1 "trusted medical resources" intro.*

- [x] Intro *(have it)*
- [x] Web access copy + Voiceflow embed *(Project ID `684db2d2921b2a3ad5910594`)*
- [x] WhatsApp access copy *(have it)*
- [x] Facebook Messenger copy *(have it)*
- [x] QR code image → `public/images/` *(regenerated crisp as `whatsapp-qr.png` via `scripts/generate-whatsapp-qr.mjs`, `c321570`)*
- [x] EN/FR note *(shipped 2026-07-20 — bilingual line under the access channels)*
- [x] → Paste to Claude Code
- [ ] **Manual (Zacharie): publish the Voiceflow web agent (`684db2d2921b2a3ad5910594`) Dev → Production** *(embed renders; Dev was republished but not pushed to Prod, so the live pane serves a ~5-month-old build until then)*

### 4. About — `/about` ✅
*5 anchor sections. Built to master doc v3.1, committed `41bee26` — anchors shipped as `#sckin · #board · #founder · #collaborators · #friends`, matching the nav dropdown.*

- [x] `#sckin` — org story + 501(c)(3) statement *(IRS determination letter linked, new tab; vision + mission included; EIN 33-1763512)*
- [x] `#founder` — your story *(full bio)*
- [x] `#board` — 9 members + bios *(responsive card grid; Zacharie's card links to Our Founder instead of repeating the bio; Maimouna + Bill intentionally bio-less, no placeholder text; Kyle + Kiari bios are {DRAFT — Zacharie to review})*
- [x] `#collaborators` — RED (FR description + AI-translated EN) · ASH–SCDC · SC3 *(logo/link/description/status/collaboration per v3.1)*
- [ ] `#friends` — *(blocked: define it; heading + anchor reserved, body intentionally empty)*
- [x] Board photos → `public/images/team/` *(landed 2026-07-26 — all nine board photos in place at the documented paths and rendering; org logos in `public/images/logos/` still pending, name-only fallback meanwhile)*
- [x] → Paste to Claude Code

### 5. Donate — `/donate` ◐
*Prioritize — revenue page. Stripe checkout is live in test mode — see the Donations (Stripe) section above. 2026-07-20 (`a261344`): eyebrow now the doc title "Support Our Work"; fine print carries the verbatim master-doc tax line ("…tax-deductible to the extent permitted by law"). **2026-07-22: defaults flip to one-time-first — see Donations section.***

- [x] Why donations matter / what they fund *(lede: sustains SickleCellPedia; expand later if desired — designed donate-band copy with child-mortality lead can be reused here)*
- [x] Suggested amounts — one-time $25/$50/$100 · monthly $10/$20/$50 · custom
- [x] ~~Recurring giving default~~ → **One-time is the default** ($25 pre-selected); Monthly keeps the "most impactful" tag *(shipped 2026-07-26, Phase 5 PR 2)*
- [x] Tax note — EIN 33-1763512, 501(c)(3) language on donate + success pages
- [ ] 2–3 condensed impact stats + link to `/impact`
- [ ] 1 patient testimonial
- [x] Confirmation / thank-you copy — `/donate/success` with IRS receipt language
- [x] → Paste to Claude Code

### 6. SickleCellPedia Pro — `/sicklecellpedia-pro`
*Pre-launch page — credibility carries it. Built to master doc v3.1 (`39ca799`); v3.1 field set + required consent checkbox → `/api/pro-lead` (`9aa2577`). **Form renders and validates but is inert pending the Google service account + Sheets env vars** — see Technical setup. **Nav label is "For Clinicians"** (2026-07-22); the page carries the full product name.*

- [x] Tagline — one-line value prop for HCPs *(2026-07-22: "Clinical decision support for health professionals treating sickle cell disease in under-resourced settings.")*
- [x] Intro *(v3.1 wording — "…and other underserved communities")*
- [x] 4 features *(mandatory citations · chain-of-thought · multi-agent · credential-based access)*
- [ ] Additional features? *([TO ADD] in the doc)*
- [ ] Lead-capture subtext *(doc's example line renders at `#register`; final copy [TO ADD])*
- [ ] Confirmation message *(doc's example line renders on submit; final copy [TO ADD])*
- [ ] Clinician testimonials
- [x] → Paste to Claude Code

### 7. Responsible AI — `/responsible-ai`
*Heavy lift. Distinctive — few nonprofits have this. **Top-level nav item (2026-07-22); page design deferred — ships with the token system's generic page template until designed.** Copy landed 2026-08-18 (Zacharie's polished draft): flat top-level sections `#approach` (five commitments + Warrior Con slides link) · `#grounding` · `#disclaimer` · `#pro` · `#limitations` · `#evaluation` · `#privacy`, replacing the 2026-07-20 `#approach`-with-sub-blocks + `#surveys` scaffold (see the 2026-08-18 History entry).*

- [x] Our approach — five commitments + link to the Warrior Con 2026 presentation
- [x] Guideline grounding & mandatory citations — with "get in touch" → `/contact`
- [x] Medical disclaimer
- [x] SickleCellPedia Pro — robustness bullets + link to `/sicklecellpedia-pro`
- [x] Known limitations — **be candid; candor is what makes this page credible**
- [x] Evaluation & benchmarking — ASCAT October 2026 · HITL surveys vs ChatGPT/Claude/Gemini, HealthBench method
- [x] Data privacy — links `/privacy`
- [x] ~~`#surveys` — intro · who can participate · what's involved · CTA · survey embed~~ **dropped 2026-08-18** — superseded by the human-in-the-loop copy in Our approach + Evaluation & benchmarking; revisit if a "Become a rater" flow ships
- [x] → Paste to Claude Code

### 8. Impact — `/impact`
*Needs real numbers. Don't let it block the other pages. **Impact ▾ went live in the nav 2026-09-16** — `IMPACT_NAV_LIVE = true` in `src/lib/nav.ts`; see History.*

- [x] Hero headline + subhead *(2026-09-15, see History)*
- [x] Stat: total conversations *(2026-09-15 — "232 substantive conversations," scoped to the 16 Mar–15 Sep 2026 transcript window, not literal all-time; see History)*
- [x] Stat: countries reached *(2026-09-15 — 25, see History)*
- [ ] ~~Stat: questions answered~~ **swapped for languages served (2)** *(2026-09-15, per instruction — see History for why "2" not "3")*
- [x] Our reach — who · where · channel split (web/WhatsApp) *(2026-09-15 — no Facebook entry: SCKIN has never run a Facebook assistant, nothing to split; see History)*
- [ ] What people ask us — themes from the 1,587-turn / 315-conversation analysis *(not in the 2026-09-15 pass — no topic-tagged data file exists yet)*
- [ ] Community testimonials *(intentionally left empty 2026-09-15 — no consented quotes yet; frontmatter contract kept so it's a data change, not a code change, once one lands)*
- [ ] Clinically evaluated — brief summary, link to Responsible AI *(not in the 2026-09-15 pass — flagged as a gap, see History)*
- [ ] Clinician testimonials *(intentionally left empty 2026-09-15 — same as community testimonials, above)*
- [x] → Paste to Claude Code
- [x] ⚠️ **No placeholder figures — funders read this page** *(this rule is why the homepage impact band deliberately uses epidemiology + the +5 yrs goal, not SCKIN traction numbers — the two are complementary, not duplicative. Satisfied 2026-09-15: every /impact figure traces to content/impact-data/*.json at build time.)*

### 9. Publications — `/publications`
*Assembly, not writing. Pull from Zotero + abstract records. Route stays top-level `/publications` (commit `a294044`); **nav placement moved under Impact ▾ 2026-07-22**. Four sections — Presentations · Publications · Abstracts · Other Contributions.*

- [ ] Intro line *(doc's example line renders; final [TO ADD])*
- [ ] EHA 2026 *(add: Submission ID EHA-4931, Abstract Code {PENDING} — PB4135 vs PB3135 unresolved; accepted; presented June 11–14 2026)*
- [x] ASCAT London 2026 *(Abstracts: paper #226, accepted as Oral, presenting author Mr Zacharie Liman-Tinguiri, SCKIN; 7–10 October 2026, Central Hall Westminster, London — confirmed 2026-09-16; link {PENDING})*
- [ ] SCDAA 2026 *(no entry in master doc v3.1 yet)*
- [ ] Globinoscope essay *(section + N°11 source link render; pending article titles/authors/pages — two clearly-marked TO-ADD entries)*
- [x] Others *(Presentations: SCD Coalition webinar Apr 21 2026 with poster Drive link; Other Contributions: public ASCAT-2025 NotebookLM link — both new-tab)*
- [x] *(Each: title · authors · venue · date · link/PDF)*
- [x] → Paste to Claude Code

### 10. Sickle Cell News — `/news`
*Page copy and labels only (`content/news.md`). Stories come from the content pipeline's website API; the `content/news/` plan and its filters were retired 2026-12-28, see History.*

- [x] Intro copy — explain the AI classifier *(v3.1 launch phase, `7a82af5`: "In development — expected September 2026" badge, social-distribution language, plain card list — no filters yet, `NewsBrowser` parked until the taxonomy ships)*
- [x] Blog subpage — `/news/blog` *(SCKIN's own announcements, linked from the News landing + News ▾ nav; card scaffold + empty state; posts authored later in `/admin` into `content/blog/`)*
- [x] Events subpage — `/events` + `/events/[slug]` *(2026-09-04: events from across the sickle cell community, relayed by SCKIN — third-party webinars, symposia, awareness days, patient-association meetings; Upcoming/Past split at render time with hourly ISR; Register + flyer + .ics links; posts in `content/events/`, copy + every label in `content/events.md`; see History)*
- [x] ~~3–5 seed posts so the page isn't empty at launch~~ **dropped 2026-12-28: stories come from the API** *(only `example-post.md` today; the three headlines used in the homepage design — EHA abstract accepted · WhatsApp launch · Warrior Con — are natural seeds)*
- [x] ~~Confirm DAG emits the agreed frontmatter contract~~ **replaced 2026-12-28 by `docs/api.yaml` in the pipeline repo** *(`title`, `date`, `summary`, `source_url`, `topics: []`, `geographies: []`, `image`)*
- [x] → Paste to Claude Code *(landing + blog shipped)*
- [x] Story list and story pages from the API *(Phase 3C, 2026-12-28)*
- [ ] Phase 3D: production API, then set `WEBSITE_API_URL` for Production

### 11. Contact — `/contact`
*Mostly stubbed. Form backend is wired; copy is not. Out of nav; footer-linked.*

- [x] Hero subhead *(2026-10-20, see History)*
- [x] Google Calendar scheduling link *(2026-10-20 — 30-minute founder call; "Prefer to talk?" now visible)*
- [x] "Prefer to talk?" line *(2026-10-20)*
- [x] Confirmation message *(2026-10-20)*
- [ ] → Paste to Claude Code

### 12. Utility ♻️

- [x] `/whatsapp` — migrate from existing site *(the WhatsApp bot's welcome links here for terms — keep consistent with `/terms`; see WhatsApp integration)* *(shipped 2026-07-19 as an **unlisted** landing page: noindex,nofollow · no sitemap entry · removed from the footer nav · normal site chrome · links to `/privacy`, `/terms`, and the feedback Google Form)* ⚠️ **must stay unlisted through the redesign — do not re-link it in the new footer**
- [ ] `/feedback` — migrate + add testimonial consent language
- [x] Footer — contact · socials · links · legal (`/privacy` · `/terms`) *(legal links added 2026-07-19; 2026-07-20 `226bb91`: real Facebook + LinkedIn URLs — confirm the LinkedIn slug spelling "knowlege" — wa.me placeholder social removed)* **2026-07-22: footer to be rebuilt to the locked design** (brand + Kit newsletter signup · Explore + Support groups · legal bar) — carry over the real social URLs and keep `/whatsapp` out
- [x] Rebuild nav to the locked 2026-07-22 set *(shipped 2026-07-26, PR #11 — hover/focus dropdowns, mobile hamburger, reserved language-toggle slot; Impact ▾ ships gated behind `IMPACT_NAV_LIVE=false` in `src/lib/nav.ts` until `/impact` has real numbers, with Publications reachable from the footer meanwhile; footer rebuilt in the same PR to the locked design, socials carried over, `/whatsapp` kept out)*
- [ ] → Paste to Claude Code *(remaining: `/feedback` form only)*

### 13. Legal — `/privacy` · `/terms`
*New pages. Blocking the WhatsApp/Meta app publish — see **WhatsApp integration** above.*

- [x] `/privacy` — Privacy Policy as a real hosted page on the SCKIN domain (e.g. `sckin.org/privacy`), **not** a Google Doc *(renders `content/legal/privacy.md` via the shared `LegalDocument` component)*
- [x] `/terms` — Terms of Service as a real hosted page on the SCKIN domain (e.g. `sckin.org/terms`), **not** a Google Doc *(renders `content/legal/terms.md`, titled "User Agreement")*
- [x] Both: distinct, permanent URLs · publicly viewable without login · stable (no link rotation) — Meta stores and periodically re-validates them *(static prerendered routes, indexable, no auth)*
- [x] ToS content consistent with what the WhatsApp bot tells users (welcome references `sckin.org/whatsapp` terms) *(`/whatsapp` links straight to `/terms` and `/privacy`)*
- [x] Link both from the footer *(Privacy · Terms, every page)*
- [x] → Paste to Claude Code *(shipped 2026-07-19)*
- [ ] **`/privacy` covers the website, not just the chatbot** *(added 2026-10-29)* — `content/legal/privacy.md` describes only SickleCellPedia / Drepanopedia. Add what sckin.org itself collects and why: the forms (Contact, newsletter, Pro interest, ASCAT, SCDAA, evaluations, "Suggest a book" — name, email, role/organization, message, newsletter opt-in) · where it is kept (Google Sheets; newsletter opt-ins copied into Kit by hand) · Cloudflare Turnstile on every form · analytics (GA4 sets cookies; Vercel and Cloudflare Web Analytics are cookieless) · Stripe for donations · retention, and how to ask for access or deletion · bump `lastUpdated`. Keep the URL unchanged — Meta re-validates it

---

## Images

Originals (full resolution) → `Products > website > Images`. Name by page and role.
Destination: `public/images/` *(currently holds `whatsapp-qr.png`; team photos → `public/images/team/`, org logos → `public/images/logos/`, blog featured images → `public/images/blog/` (empty since 2026-09-04), event flyers → `public/images/events/` — the documented per-person/per-org filenames are already referenced in `content/about.md`, so files appear on drop-in with no code change)*.

- ~~`home-hero.jpg`~~ *(dropped 2026-07-22 — locked design is minimal-typographic, no hero image)*
- ~~`home-tool-pedia.jpg` · `home-tool-pro.jpg` · `home-tool-news.jpg`~~ *(dropped 2026-07-22 — product cards are text-only in the locked design)*
- [x] `sicklecellpedia-qr.png` *(regenerated crisp as `whatsapp-qr.png` via `scripts/generate-whatsapp-qr.mjs` (`c321570`), shown on SickleCellPedia)*
- [x] Board photos (×9) → `public/images/team/` *(landed 2026-07-26 — renamed to the documented `team-<name>.jpg` paths, converted to JPEG and resized to max 960px, 15.6 MB → 1.2 MB total; all nine render on `/about`, initials placeholders retired)*
- [ ] Founder photo
- [ ] Org logos (RED · ASH–SCDC · SC3) → `public/images/logos/` *(name-only rendering meanwhile)*
- [ ] `publication-genai-safety-poster.jpg` *(poster thumbnail for the Presentations entry)*
- [ ] SCKIN logo *(pull from current site)*
- [ ] **Alt text for every image** — accessibility + SEO *(QR + board/logo alts shipped; hero/tool alt TODOs in `content/home.md` become obsolete with the redesign — remove them in Phase 5)*

---

## After the content

- [x] ~~**Finish the design deliverables**~~ **closed 2026-07-26** — the two comp revisions resolved in the imported comps · token exports verified in-repo · component designs descoped as Phase 5 blockers (see Design section); the only standalone design task left is News cards/filters, deferred on the taxonomy
- [ ] **Stakeholder feedback (post-launch)** — Wunmi + Lewis review the deployed staging site; revisions applied as token/copy changes *(pre-implementation gate waived 2026-07-22)*
- [x] **Phase 5 (Claude Code)** — **shipped 2026-07-26 as PRs #11/#12/#13**: tokens wired into the theme + Inter · nav/footer rebuilt to the locked set · `/` rebuilt to the locked design · all pages restyled with tokens (page markdown untouched except home.md, rewritten by design) · donate default flip + note field · one-line hypothesis distillation *(see the 2026-07-26 Phase 5 History entry)*
- [ ] Integrations — Voiceflow embed · Stripe checkout · embed/licensing form link
- [ ] QA — `design-review` skill against the staging URL · accessibility (WCAG AA — use the AA-safe red stop from the token export for small text on light backgrounds · `prefers-reduced-motion` degrades scroll reveals to static) · mobile · performance on a throttled connection *(low-bandwidth mobile is a primary audience)*
- [ ] Domain cutover — lower TTL a few days ahead · point sckin.org DNS at Vercel · keep Squarespace live until it resolves *(Vercel provisions SSL automatically once DNS verifies)* · update the Stripe webhook URL after cutover
- [ ] *(Post-launch: Decap CMS at `/admin` — needs a GitHub OAuth app + one-file OAuth handler API route · news auto-repost to FB/LinkedIn · registrar move to Cloudflare · then the MCP server on AWS)*

---

## Suggested order

**Design close-out:** ~~revisions + token export + stakeholder gate~~ ✅ *(closed 2026-07-26 — revisions resolved in the comps, tokens exported + frozen, gate waived; component designs descoped as blockers same day — only News cards/filters remains, deferred on the taxonomy)*
**Implementation:** nav/footer + Home rebuild + donate changes (one PR or a short series)
**Content in parallel:** Responsible AI copy → Impact numbers → Contact → Utility
**Warm-ups already done:** Mission · SickleCellPedia · About · Publications structure

Impact last on purpose — it depends on numbers you may still be gathering, and it gates its own nav item, nothing else.

---

## History

### News comes from the content pipeline's API, with a page per story (2026-12-28)

Phase 3C. Stories approved in the review portal now reach the site by
themselves, and each has its own page that social posts can link to. Decisions:

- **The API replaces the "external DAG writes `content/news/*.md`" plan.**
  Removed: the `[EXAMPLE]` post, `content/news/`, `NewsBrowser`, `getAllNews`,
  `getNewsFacets` and their types. The site reads the pipeline's public,
  read-only website API on the server only (`src/lib/news-api.ts`).
- **On/off switch: `WEBSITE_API_URL`.** Unset means off: `/news` shows its intro
  and "In development", and story addresses are 404s. It is set for Preview
  only, with the development API, until Phase 3D provides production. As a
  second lock, the production deployment refuses the development API's address,
  so test stories cannot reach sckin.org through a wrong setting.
- **Freshness and failure.** Answers are cached for 60 seconds and are not shown
  past two minutes old without asking again. On a failure the last good copy
  stays for at most 6 hours; after that, or with no copy, a short message, never
  "not found". A list item that does not fit the contract is logged with its id
  and left out, so one bad item cannot take the list down. The checked answer is
  cached rather than the HTTP response, because Next's `fetch` cache keeps an
  old 200 when a 404 follows it, which would leave an unpublished story up.
- **Address `/news/{uuid}`, browser title "News from {publisher}, {date}".**
  Google Analytics receives both, and headlines often name a condition. The
  headline is the H1 and `og:title`.
- **Order** is the API's: most recently added to the site first, so the
  publishers' dates on the cards are not always in order.
- **Labels:** "Opinion", "Promotional", and "AI-generated" or "AI-generated,
  edited by a reviewer". The publisher's credit line and notice show in full.
- **Archived stories** keep their address and say so, with `noindex`.
- **No pictures:** loading one would send visitors' details to the publisher.
- **"Expected September 2026" removed** from `/news` and the home page badge;
  both say "In development" with no date.
- **Latest News** in the nav now means stories from other publishers. This
  supersedes "SCKIN's own news" in the 2026-09-04 entry; SCKIN's own updates
  are in the Blog.
- **Out of scope for now:** filters and search, stories on the home page, the
  sitemap, French.

### SCDAA iron overload webinar listed under Events (2026-11-04)

Zacharie supplied SCDAA's flyer (`SCDAA 2026 11 05 SCD and IRON
Overload.jpg`) for **Blood Transfusions and Iron Overload in Sickle Cell
Disease**, a one-hour SCDAA webinar on Thursday 2026-11-05, 12 to 1 pm ET,
presented by Anish Chackochan, MD, MBA (Chiesi Global Rare Diseases), hosted
in partnership with Chiesi. It is a relayed third-party event, so it went into
`content/events/`, not the Blog. Decisions:

- **Neutral slug; real talk title as the page title (rule waived for this
  page).** The CLAUDE.md rule keeps condition names out of URLs and page
  titles, because gtag sends both to GA4. The first version (PR #57) applied
  the rule to both: slug `scdaa-webinar-2026-11-05` and the title "SCDAA
  webinar with Anish Chackochan, MD, MBA". The same day, Zacharie chose the
  real talk title, **Blood Transfusions and Iron Overload in Sickle Cell
  Disease**, as the title (H1, `<title>`, card heading). This waives the
  rule's page-title half for this event only: GA4 now receives "iron
  overload" in `page_title` for this page. The slug stays neutral, so the
  URL rule still holds and the published link doesn't change. The rule in
  CLAUDE.md stands for everything else.
- **Times:** `-05:00` offsets, because US daylight saving time ends 2026-11-01.
- **Registration:** the flyer's `bit.ly/SCDAA-IronOverload`, kept as printed,
  as with the Chicago summit's tinyurl. It resolves to a Zoom registration
  page, so `platform: Zoom`.
- **Facts:** the flyer, plus two facts from Zacharie. The event is free
  (`cost: Free`), and SCDAA shared it with SCKIN (`sourceNote`). The body
  makes no medical claims; the standard community disclaimer covers the
  pharma partnership.
- **Assets:** the flyer came as a 1200×1500 JPG, re-encoded without metadata
  to `public/images/events/scdaa-webinar-2026-11-05.jpg`. A one-page PDF
  converted from the same image goes to
  `public/documents/scdaa-webinar-2026-11-05.pdf`, so "Download the flyer
  (PDF)" stays accurate. The detail page's hardcoded 1600×2071 image
  dimensions are left alone: `h-auto w-full` renders the 4:5 flyer
  correctly.

### Next.js 16.2.10 → 16.4.3 for security fixes (2026-10-30)

GitHub listed 33 Dependabot alerts on `main`, about 25 of them in Next.js.
`npm audit` also reported three newer Next.js advisories covering every
version up to 16.4.0, one of them critical (remote code execution through the
Image Optimization API with SVG files). The site uses `next/image`, so that one
applies. 16.4.3 is the first release that fixes all of them, which is why this
goes past the last 16.3 patch (16.3.8).

- **`next` is pinned at `16.4.3`** (exact, as before). React stays 19.2.4.
- **`npm audit fix` (no `--force`)** moved indirect packages within their
  allowed ranges: `js-yaml` 3.15.2, `nanoid` 3.3.20, `source-map-js` 1.2.2,
  `baseline-browser-mapping` 2.11.34. `sharp` (0.35.5) and `postcss` (8.5.23)
  came with Next.
- **Left open: `zod` (high), via `@vercel/oidc` → `@vercel/cli-config`.**
  Fixing it means `@vercel/oidc` 4.x (a major version) or a forced `zod`
  override. That package signs the Google Sheets calls behind every form, and
  testing a change means real submissions on the preview. The flaw is in
  parsing the developer's local Vercel CLI config, which no site visitor can
  reach. To do separately.
- **The middleware bypass advisory** (Turbopack, single locale) matched this
  site's setup, but `src/middleware.ts` only does locale routing, not access
  control.
- **Build warnings, not errors:** the `middleware` file convention is
  deprecated in favour of `proxy`, and `metadataBase` is unset. Both are
  separate follow-ups.
- **Checked on a local production build:**
  - Every listed page returns 200, and an unknown path returns 404.
  - `/en/mission` redirects (308) to `/mission`.
  - `next/image` URLs serve images.
  - The form and checkout API routes reject an empty request with 400.

### Articles page: foundational papers for clinicians (2026-10-29)

`/resources/articles` ships as the second Resources product: a chronological
reading list of 29 foundational peer-reviewed papers on sickle cell disease,
for healthcare professionals. Static build: no agent, database or API route.
Decisions:

- **Data in `content/articles.json`, not one Markdown file per entry.** Books
  uses `content/books/*.md`, but these records are headed for an `articles`
  table in Postgres. A JSON array keeps the field names 1:1 with that table
  (`ArticleRecord` in `src/lib/articles.ts`). `content/impact-data/*.json` is
  the precedent for JSON in `content/`. Page copy stays in
  `content/articles.md`. No Decap collection.
- **`editorNote` is internal and never ships.** `getAllArticles` drops it on
  the server, so it is absent from the HTML, the client props and the JS
  chunks (checked by grepping the build).
- **Order:** oldest first by default, with a "Newest first" toggle
  (`?sort=newest`). Same-year papers keep their order in the JSON file, and
  newest-first is the exact reverse. Filters never reorder.
- **Filters** follow the Books pattern: pill rows for Theme, Impact, Study
  type, Region (a record matches if any of its regions is selected) and
  Population. OR within a row, AND across rows. A "Show only" row holds the
  Guidelines (`tags` contains "Guidelines") and Free-full-text toggles.
  Options are derived from the data in a fixed order. State lives in the
  query string (`?theme=biology&study=rct&guidelines=1&free=1`). "Clear
  filters" keeps the order. As on Books, the rows wrap on mobile rather than
  collapse.
- **`PillRow`, `Facet` and `facetSlug` moved to shared modules**
  (`src/components/PillRow.tsx`, `src/lib/facets.ts`). The Books page uses
  them unchanged.
- **Cards:** year in the left column (where Books shows the cover), the short
  title as the heading, the citation, "What it established", then badges
  (theme, Guidelines, impact, study type, population, regions; each with a
  visually hidden facet name) and links. "Free full text" is a filled red
  pill; DOI and PubMed are outlined. All three open in a new tab with
  `rel="noopener noreferrer"`, and each is hidden when null (Ohene-Frempong
  1998 has no DOI). Population "All" reads "All ages" on the card.
- **Card anchors are `{year}-{firstAuthor}`, not the record id (decided
  2026-10-29).** The brief asked for `id={record.id}`, but ids end in the
  short title, which often names a condition
  (`2000-vichinsky-acute-chest-syndrome`). A shared deep link would put that
  in the URL, and GA4's `page_location` can carry the fragment. That breaks
  the CLAUDE.md rule against condition names in URLs, so the rule stands and
  the brief was amended. Cards are deep-linked as `#2000-vichinsky`. A second
  paper with the same year and first author gets `-2`, counted oldest first.
  `articleAnchors` in `src/lib/articles.ts` derives the anchors. The record
  `id` is unchanged: it stays the data key, so `supersededBy` still names an
  id, and the page translates it to the anchor. The JSON-LD `@id`s use the
  anchors too.
- **Built but unused today:** `hostedPdf` adds a "Download PDF" button for
  `/articles/{hostedPdf}` under `public/articles/` (no PDFs are in the repo).
  `plainLanguageNote` shows under "Why it matters". `currency: "Superseded"`
  mutes the card, adds a "Superseded" tag and links to the `supersededBy`
  card. A link to a card hidden by the current filters clears them so the
  card shows. All three were checked with temporary values, then reverted.
- **JSON-LD:** an `ItemList` of `ScholarlyArticle` (title, first author,
  year as `datePublished`, journal as `isPartOf`, DOI URL as `sameAs` when
  present).
- **Registration:** Articles is a live link in the Resources ▾ menu (desktop
  and mobile) and on the `/resources` hub. The hub copy no longer promises a
  plain-language note on every entry. `/resources/articles` is in
  `sitemap.ts`.
- **Not done here:** scanning or ingestion, Postgres, hosted PDFs,
  translations, social posting.

### Bookshop.org buttons only where Bookshop sells the print book (2026-10-29)

Every "Buy on Bookshop.org" link was opened in a browser (affiliate account
130592, now verified) and compared with SCKIN's 21-title Bookshop.org list.
Rule: **the Bookshop button appears only when Bookshop.org sells a print
edition** — or, for the two titles that exist there only as ebooks, the
ebook; otherwise the card shows "Buy on Amazon" alone.

- **Kept (18):** the link loads a print edition that can be added to the cart
  or backordered.
- **Re-pointed (1):** *Sickle Cell Disease and Hematopoietic Stem Cell
  Transplantation* goes to the 2017 hardcover (9783319623276); Bookshop does
  not stock the softcover reprint the entry lists. `isbn` stays the softcover.
- **Ebook links (2):** *A Sick Life* (9781623368616) and *A Kids Book About
  Sickle Cell Disease* (9798892810654) link to their ebooks, matching the
  Bookshop.org list — Bookshop has no print edition of either, and its page
  shows "Ebook" as the only format. (First removed, then restored the same day
  for consistency with the list.)
- **Removed, no print edition for sale (13):** the link 404s for *Hope &
  Destiny*, *Hope & Destiny Jr.*, *A Doctor in a Patient's Body*, *Everyday
  with Sickle Cell*, *Sickle* (Friend), *Sickle Cell Superstars* and *The
  Ultimate Sickle Cell Activity Book*, and shows "Unavailable" for *Living
  With Sickle Cell Disease*, *Resilience*, *My Life as a Sickle Cell Warrior*,
  *Sickle Cell Disease* (Serjeant), *Sickle Cell Disease* (Erhabor) and
  *Understanding Sickle Cell Disease* (Bloom — Bookshop's same-titled book is
  a different author).
- Each blank `bookshopUrl` carries a dated YAML comment giving the reason, so
  a re-check knows what to look for.

### Books page links SCKIN's Bookshop.org list (2026-10-29)

"Browse our list on Bookshop.org — buying there supports independent
bookstores." links to
https://bookshop.org/lists/sickle-cell-books-recommended-by-sckin, opening in
a new tab with `rel="noopener sponsored"`. Copy lives in `store:` in
`content/books.md`.

- **Below the disclosures, not in the intro or inside them.** The list link
  is an affiliate link, so it follows the commission disclosure like every
  other one on the page. The disclosure lines themselves stay plain, with no
  call to action.
- **"Our list", not "every book".** Bookshop.org does not carry every title
  on the page.

### Optional email and newsletter opt-in on "Suggest a book" (2026-10-29)

Reverses the "no email" decision of 2026-10-28 below. The form gains an
optional **Email** ("so we can tell you if we add the book") and, only once an
email is typed, an **unticked** "Send me the SCKIN newsletter." box.

- **Unticked, not pre-ticked.** A public page asks for an active opt-in (the
  SCDAA pre-tick was a conference-floor choice and does not carry over).
- **Columns** are now `id, created_at, title, author, publication_year, isbn,
  email, newsletter, locale, status, notes`; the tab's header row was updated
  at deploy. `newsletter` is `TRUE` only with an email; without one it is
  `FALSE` whatever was posted.
- **Opt-ins are moved into Kit by hand**, as for the ASCAT, SCDAA and
  evaluations forms — nothing syncs automatically.
- **Success copy** gains "…and we'll let you know if we add it" when an email
  was given. The spreadsheet's email notifier sets reply-to from the `email`
  column, so a suggestion with an email can be answered from the notification.
- **Open gap:** the site's privacy notice (`content/legal/privacy.md`) covers
  only the SickleCellPedia chatbot, not the website's forms — this one or the
  ones that already collected email. Tracked in §13 Legal.

### "Suggest a book" form on the Books page (2026-10-28)

A "Suggest a book" toggle between the disclosures and the filters opens an
inline form (the site has no modals): Title, Author, Publication year, ISBN
(optional). It posts to `/api/book-suggestions` through
`createSubmissionHandler` (rate limit, honeypot, Turnstile, validation) and
appends to the hand-made **`book_suggestions`** tab of SCKIN Website Contacts.
Decisions:

- **No email or name, no promised reply.** The success line is "Thanks — we
  review every suggestion." Suggestions are reviewed in the sheet: `status`
  starts at `new`, `notes` is left for the reviewer.
- **Columns** `id, created_at, title, author, publication_year, isbn, locale,
  status, notes`, verified before the first write of an instance and never
  written (the scdaa header check is now a shared `assertTabHeaders`).
  `id` is `crypto.randomUUID()` and `locale` is `DEFAULT_LOCALE`, both as for
  contacts. The year is written as a number.
- **Validation.** Title and author required, up to 200 characters; year a
  whole number from 1900 to the current year (resolved per request); ISBN
  optional, ISBN-10 or ISBN-13, checksum-checked and stored without hyphens or
  spaces. `FieldSpec` gained `integer` and `isbn` types for this. In the
  browser the same rules give native validation messages, the ISBN checksum
  through `setCustomValidity`.
- **A filled honeypot** gets the shared handler's silent `ok` and writes
  nothing, as on every other form.
- **English only.** `LOCALES` is `["en"]`, so the copy lives in the `suggest`
  block of `content/books.md`. When French ships, the link reads "Suggérer un
  livre".
- **Tested on the PR preview, not locally.** The Sheets variables exist only
  in Production and Preview, so a local `next dev` acknowledges without
  writing.

### Resources section and the Books page (2026-10-28)

New top-level **Resources ▾** nav section for five products: Books, Articles,
Clinical Trials, Educational Material and Who's Who. Only Books ships. This
amends the locked 2026-07-22 nav set (Decisions locked → Navigation); News
stays last before Donate. Decisions:

- **Nav.** "Resources" links to `/resources`; "Books" to `/resources/books`.
  The other four render as plain text with a "Coming soon" tag, not links, in
  both the desktop dropdown and the mobile menu (`NavChild.href` is now
  optional, with `comingSoon`).
- **Desktop nav starts at `lg` (1024px), not `md`.** Seven items need about
  1,050px at the 26px gap. The six-item nav already wrapped labels and
  overflowed between 768 and ~960px. Tablets now get the hamburger; from 1024
  to 1279px the gap tightens to 16px and labels never wrap.
- **`/resources` hub** (`content/resources.md`): one intro paragraph (curated,
  human-reviewed, not medical advice) and five cards in nav order. Books is a
  link card; the others are non-clickable with a "Coming soon" pill.
- **`/resources/books`** (`content/books.md` for copy, `content/books/*.md`
  for entries, frontmatter only). Audience and Theme pill rows: OR within a
  row, AND across rows. Filter and sort state lives in the query string
  (`?audience=patients,caregivers&theme=health&sort=az`). Default sort is
  `order` ascending, with A–Z and Year (newest) as alternatives. The server
  renders the unfiltered list, so the default view works with JS disabled.
  The URL is applied after hydration.
- **No clinical-review gate (decided 2026-10-28).** The brief's
  `clinicalReviewNeeded` flag and `PUBLISH_UNREVIEWED_BOOKS` override were
  built, then removed before merge at Zacharie's request. The field is gone
  from the entries, the loader and Decap. Every entry in `content/books/` is
  published. The one flagged title, "Sickle Cell Natural Healing: A Mother's
  Journey" (Tamika Moseley), was dropped from the list rather than held.
- **Themes: Health · Social · Memoirs · Biography · Fiction (decided
  2026-10-28).** The brief's three themes plus two. Fiction exists so a
  novel is never filed as a true account on a health site; Biography covers
  lives told by others. Retagged: "Clemmie" (Memoirs → Biography),
  "Blood Picture" (+ Biography), "Six pieds dans l'os" (Memoirs → Fiction).
- **Book cards.** The cover comes from Open Library by ISBN
  (`?default=false`). With no ISBN, or if the cover fails, the card shows a
  designed title card on `--surface-band` (brand red). CTAs: "Read free"
  leads when `freeUrl` is set; otherwise "Buy on Bookshop.org" is primary and
  "Also on Amazon" secondary. Each is hidden when empty, and all open in a new
  tab. Only the two store links carry `rel="noopener sponsored"`. "Zach's
  Pick" badge on `zachPick: true`.
- **Disclosures** sit above the filters, before any affiliate link: the FTC
  affiliate disclosure, plus a note that many titles are self-published
  personal accounts, not medical guidance.
- **Decap collection** for `content/books` in `public/admin/config.yml`:
  multi-selects for audience, theme and language, toggles for booleans,
  number for `order`, string for `isbn`. Select options store the values the entries
  use: ISO 639-1 codes for language (`en`, `fr`, `es`, plus `pt`, `ar`) and
  slugs for audience and theme. The collection config only: the `/admin` app
  and its GitHub OAuth handler are still Future work.
- **`PageHeader` overline is `text-body`**, site-wide. The muted grey (4.1:1)
  failed Lighthouse colour contrast at 13px.
- `/resources` and `/resources/books` are in `sitemap.ts`. Lighthouse
  accessibility: 100 on both pages, mobile and desktop.
- **First entries:** 36 arrived and 35 are published (Natural Healing dropped,
  above). Seven are Zach's Picks.
- **Blurb edits (2026-10-28):** Clemmie now credits James Herrick with the
  1910 case report (Noel was the patient). The NHLBI blurb makes no claim
  about SickleCellPedia's knowledge base. The "most widely read" claim for
  A Sick Life stays.
- **Self-hosted covers (decided 2026-10-28).** Covers live at
  `public/images/books/{isbn}.jpg` (sRGB JPEG, 360px wide, ~45 KB) and win
  over Open Library. Source order: publisher or author site, else Google
  Books. 20 are stored: 13 from publishers (PRH, Taylor & Francis ×2,
  University of Tennessee Press, HPC International ×2, McGraw Hill,
  IntechOpen, L'Harmattan, Cleverly Changing Press ×3, author's press) and
  7 from Google Books. Clemmie uses Google Books because the publisher image
  is a mockup; My Life Beyond because Mayo Clinic Press blocks downloads;
  My Brother because AuthorHouse only has a small GIF. 9 more come from Open
  Library. Zacharie supplied the last five by hand ("A Doctor In A Patient's
  Body", "Everyday with Sickle Cell", "Sickle", "Sickle Cell Superstars" and
  the NHLBI report), and later a sharp "Dying in the City of the Blues" to
  replace Open Library's faded scan. The NHLBI report has no ISBN, so an entry without one
  uses `public/images/books/{slug}.jpg`. Every book now has a cover; the red
  title card remains as the fallback. Covers are fitted, not cropped, so
  square picture books show whole.
- **Data fixes from the covers:** Hope & Destiny Jr. (2023, rev. 3rd ed.) is
  by Lewis L. Hsu, Carmen C. M. Rodrigues and Silvia R. Brandalise, not
  Platt/Eckman/Hsu. Hope & Destiny author order follows its cover. "My
  Brother Has Sickle Cell" adds co-author Dwayne C. Robinson. The Erhabor
  volume gets its open-access link (intechopen.com/books/11293) as "Read
  free".
- **Amazon affiliate links (2026-10-28).** Associates tag `sckin00-20`
  (public by design: it ships in every link). Links are built from the ISBN:
  `amazon.com/dp/{ISBN-10}?tag=sckin00-20` for the 31 books with a
  978-prefixed ISBN, and an ISBN book search with the tag for the three with
  979 ISBNs (no ISBN-10 exists). They were not checked page by page: Amazon
  answers scripted checks with a CAPTCHA. The method was confirmed on "A Sick
  Life" (product page loads) and "Six pieds dans l'os" (computed ID matches
  the supplied link). The button reads "Buy on Amazon" when there is no
  Bookshop link, "Also on Amazon" beside one. The disclosure now carries
  Amazon's required statement: "As an Amazon Associate, SCKIN earns from
  qualifying purchases."
- **Bookshop.org affiliate links (2026-10-28).** Affiliate ID 130592
  (verification pending at the time). Every book with an ISBN links to
  `bookshop.org/a/130592/{ISBN-13}`, so "Buy on Bookshop.org" is the main
  button and Amazon reads "Also on Amazon". Not checked title by title:
  bookshop.org puts a Cloudflare bot check in front of scripted requests.
- ~~**Open:** confirm which titles Bookshop.org stocks (via the shop's list
  build) and drop or re-point the links for any it doesn't.~~ Done
  2026-10-29, see that day's entry. Amazon is the US store only: visitors
  outside the US land on amazon.com.

### /evaluations — rater sign-up for the SickleCellPedia benchmarking study (2026-10-27)

New page `/evaluations` ("Help us evaluate SickleCellPedia — A 2-hour evaluation
study for medical professionals"), modelled on `/ascat`: copy in
`content/evaluations.md`, `EvaluationsForm` (same honeypot, Turnstile, styling),
and `/api/evaluations` through `createSubmissionHandler`. The two rating
criteria (medical accuracy 1–5, duty to inform pass/fail) are verbatim from the
study protocol. The footer cites the ASCAT 2026 abstract (Br J Haematol,
doi:10.1111/bjh.70838) and links the SCDAA 2026 poster. Decisions:

- **Not in the nav.** The page is reached from print QR codes and referral links.
  It is indexable, with Open Graph tags like `/ascat`.
- **`?ref=` prefills "Referred by"** from `EVALUATION_REFERRERS` in
  `src/lib/form-specs.ts`, for example `?ref=besser` gives "Dr Martin Besser,
  Cambridge". An unknown code is prefilled as typed, and the field stays
  editable.
- **Sheet tab `evaluations`** in SCKIN Website Contacts, one column per field
  (`timestamp, name, email, stage, qualification, organisation,
  evaluation_language, referred_by, newsletter, message`). The form's
  "Institution" field goes in `organisation`. The tab and its header row were
  created on 2026-10-27, styled like `scdaa`. Unlike the ASCAT and scdaa
  tabs, the code will also add the tab if it is missing and write the header
  into an empty row 1. A row 1 that differs from the expected header still
  fails loudly with a 500 and is never overwritten.
- **No automatic email; follow-up is manual.** A Resend integration was built
  on this branch and then removed before merge. It would have sent each rater
  their form link and the study lead a sign-up notice, which needed a new
  vendor, three DNS records, an API key and a privacy-policy mention. For a
  few dozen raters, a personal email from the study lead works better. The
  confirmation screen gives the rater the form link for their language straight
  away and says "We will also be in touch by email". The study lead hears
  about each sign-up from the spreadsheet's own Apps Script notifier, which
  checks the `contacts`, `ascat`, `scdaa` and now `evaluations` tabs every
  5 minutes and sets reply-to to the submitter. That script lives in the sheet,
  not in this repo.
- **The rating-form links live in `EVALUATION_FORM_LINKS`** in
  `src/lib/form-specs.ts`, beside the language options they are keyed by.
  They point to the Google Forms "SCKIN EHA-2026 — Évaluation (EN)" and
  "(FR)". Both open signed out (checked 2026-10-27, after the EN form was opened
  to anyone with the link).
- **First `sitemap.ts`.** It covers the nav and footer pages, `/evaluations`,
  event pages and friend pages. It deliberately excludes `/whatsapp` (locked),
  `/ascat` and `/scdaa` (conference pages, kept out by design), `/feedback`
  (not migrated) and `/donate/success`. There is still no `robots.ts`.
- **Print QR codes.** `scripts/generate-print-qr.mjs` writes four PNGs to
  `public/images/qr/`: `/evaluations`, the SCDAA poster PDF, `/sicklecellpedia`
  and `wa.me/15557513738`. They are not shown on any page.
  `public/images/whatsapp-qr.png` is unchanged.

### SCDC Peer-Learning Exchange post links the recording (2026-10-21)

The April 2026 Peer-Learning Exchange #5 talk was filmed and published by the
Sickle Cell Disease Coalition. `content/blog/scdc-peer-learning-exchange-2026.md`
now carries a `cta` pill, **Watch the recording** →
`https://www.youtube.com/watch?v=9yio6bUqbys`, plus a body line noting the
session was recorded. Published on the Coalition's own YouTube channel
(`@sicklecelldiseasecoalition6096`, confirmed via oEmbed). Decisions:

- **Linked, not embedded.** A YouTube iframe would set third-party cookies and
  widen the open consent-banner gap; the post links out instead.
- **Canonical watch URL**, without the `?si=` share token.
- **`cta`, not a body link** — off-site links belong in frontmatter so they
  open in a new tab (body Markdown renders same-tab). `date` is unchanged, so
  the post keeps its place in the newest-first blog order.
- The **View the poster** link moved from the body to frontmatter `links`, so
  it opens in a new tab beside the CTA instead of same-tab (Zacharie, same
  day). `content/blog/warrior-con-2026.md` still has the same pattern — a
  body link to Google Slides — left for a separate decision.
- `content/publications.md` lists the same talk but its `PublicationEntry`
  schema allows only one `link`, now the poster. Adding the recording there
  needs a `links` array or a swap — open.

### Cloudflare Web Analytics added as a third measurement system (2026-10-20)

Reverses the "no third analytics package" rule, at Zacharie's request after
reviewing the trade-offs. Decisions:

- **Why:** real-user page-speed data (Core Web Vitals) from visitors' actual
  phones and connections, which neither GA4 nor Vercel Web Analytics shows —
  relevant for an audience largely on mobile networks (Nigeria first in the
  assistant's country data).
- **Vercel Web Analytics stays the official visit count** (the Impact page
  source). The three tools will never agree exactly; Cloudflare's visit counts
  are secondary.
- **Privacy:** cookieless, no consent banner needed, no visitor profiling.
  Cloudflare sees page paths and IPs; condition names stay out of URLs as
  before.
- **Setup:** JavaScript snippet only (site "sckin.org" in Cloudflare Web
  Analytics). sckin.org is not a Cloudflare zone; DNS stays on Route 53.
  Beacon token committed in `src/lib/analytics.ts` (public by design, like the
  GA ID). Same production-only gate as GA4 and Vercel.
- CLAUDE.md now lists three systems and caps it there ("no fourth").

### Contact page copy filled in; booking section hidden until its link exists (2026-10-20)

Zacharie's picks for the four `[TO ADD]` / `[PLACEHOLDER]` slots in
`content/contact.md`:

- **Subhead:** "For partnerships, press, volunteering and research enquiries."
- **Confirmation:** "Thank you — your message has reached our team, and we'll
  be in touch." Deliberately no response-time promise.
- **"Prefer to talk?":** "Book a 30-minute call with our founder, Zacharie
  Liman-Tinguiri." The section now renders only when `schedule.cta.href` is
  set, so the page never ships a dead "Schedule a call" link. The Google
  Calendar booking URL (`calendar.app.google/rjdDk4cz7gvHVHxo6`) was added the
  same day, so the section is live.
- **Body:** the Markdown body is now the lead-in line *above* the email and
  social links ("You can also reach us by email, or find us on Facebook and
  LinkedIn:"), instead of free prose at the bottom that would have repeated
  the address right below the links.

### Cloudflare Turnstile on every form; bot rows marked spam (2026-10-20)

Between 3 Aug and 20 Oct 2026, 36 of the 48 rows in the contacts tab were bot
submissions: random mixed-case names and countries, dot-padded Gmail
addresses, `[Press or media]` messages signed "Organization: <random> LLC", and
a contact + pro_interest pair posted 1–10 seconds apart from the same
address (~18 runs, accelerating in October). They were marked `status = spam`
in the sheet on 2026-10-20; real rows stay `new`. The ascat tab had no bot
rows; the scdaa tab was empty.

The existing honeypot and in-memory rate limit did not stop them: the bots
post JSON straight to `/api/contact` and `/api/pro-lead` without rendering
the page, so the hidden field never exists for them. Decisions:

- **Cloudflare Turnstile, verified server-side** in `createSubmissionHandler`
  (`src/lib/turnstile.ts`), after the honeypot and before validation. One
  check covers all five routes: contact, pro-lead, newsletter, ascat, scdaa.
- **Client:** `src/components/TurnstileWidget.tsx`, mounted in
  `SubmissionForm`, `NewsletterSignup`, `AscatForm` and `ScdaaForm`.
  `appearance: "interaction-only"` on a Managed-mode widget, so most people
  see nothing. The widget's hidden `cf-turnstile-response` input rides in the
  existing FormData payload; the handler's whitelist drops it before the row
  is written. Submit stays disabled until a token arrives; the widget resets
  after any failed submit (tokens are single-use, 5-minute expiry). No npm
  dependency — the official script is loaded once, explicit-render mode.
- **Failure is visible, not silent** (403 + the form's fallback email), unlike
  the honeypot's silent `ok:true`, so a real person with an expired token is
  never shown a false "sent".
- **Fail closed in production** if `TURNSTILE_SECRET_KEY` is missing; skipped
  with a warning outside production so bare `next dev` still works.
- **Keys (Vercel env):** `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and
  `TURNSTILE_SECRET_KEY`. Production uses the Cloudflare widget "SCKIN website
  forms" (hostnames sckin.org, www.sckin.org — DNS stays on Route 53;
  Turnstile does not need the zone on Cloudflare). Preview and Development use
  Cloudflare's always-pass test keys, because preview URLs are not on the
  widget's hostname list.
- **No Cloudflare Web Analytics beacon in this PR.** Superseded later the same
  day — see "Cloudflare Web Analytics added as a third measurement system".

### SickleCellPedia chat pane: definite height fixes unreachable mobile input (2026-10-15)

Reported on an iPhone 17 (402×874, Safari): the chat area was cramped and the
message input nearly impossible to reach. Diagnosed against the live site with
same-origin iframes at 390×844, 402×874 and 440×956, reading inside the widget's
shadow root.

**Root cause.** The container at `VoiceflowEmbed.tsx` carried `min-height: 600`
and no definite `height`. Voiceflow's pane is `height: 100%`, which against an
indefinite parent degenerates to `height: auto` — so the pane *grew with the
conversation* (measured 489 → 844px) instead of scrolling internally, until it
hit a phone-only rule in Voiceflow's stylesheet:
`@media (max-width:768px){ ._1h5tt2v0{height:100%;max-height:100vh} }`.

Because the pane starts 431px down the document (52px sticky header + `py-14` +
`PageHeader`), the input row ended up 300–431px below the fold and moved further
down with every message. On a 390×844 phone it was unreachable at **any** scroll
position: pane (844) + header (52) exceeds the viewport. Severity scales
inversely with screen height, which is why it surfaced on the iPhone 17.

**Fix.** `className="w-full h-[min(600px,70svh)] md:h-[600px]"` — a definite
height, so `height: 100%` resolves and the widget's own message scroller takes
the overflow. Verified at runtime: growth goes flat (600→600), the
`.vfrc-chat-dialog__container` scroller engages (479 visible / 677 scrollable),
and the composer returns to reach at every size. The `md:` breakpoint (768px) is
chosen to match Voiceflow's own `@media (max-width:768px)` boundary exactly.

**Desktop was affected too.** Measured at 1421×808, the pane grew 455 → 609px,
past the 600px floor, with `max-height: 100%` of an indefinite parent resolving
to no cap at all — no `100vh` backstop, since that rule is phone-only. The flat
`md:h-[600px]` caps that growth as well. This is a deliberate desktop behaviour
change, not a no-op.

**Ruled out** (so they are not re-investigated): input `font-size` is 16px, so no
iOS auto-zoom — the 14px hidden `<textarea>` Voiceflow leaves in `<body>` is an
orphaned autosize mirror, never focused. No `transform`/`filter`/`backdrop-filter`
/`contain` on any ancestor — `SiteHeader`'s `backdrop-blur-xl` is a *sibling* of
`<main>`. Viewport meta is correct (`width=device-width, initial-scale=1`, no
`maximum-scale`). No flex/grid parent forcing height. `overflow-hidden` at
`sicklecellpedia/page.tsx:32` is kept — it clips the widget's square corners to
the rounded border and no longer risks clipping content now that the pane scrolls
internally.

**Known limitation.** The fix keys on width but the problem is height: a landscape
iPhone (874×402) is ≥768px wide and takes the `md:` branch, so a 600px pane in a
402px-tall viewport is still unreachable. Portrait only, as scoped.

**Not done.** `env(safe-area-inset-bottom)` padding is unnecessary — the pane is in
normal document flow with content below it, so it never sits at the screen bottom.
`visualViewport` keyboard handling is deferred pending the on-device check; note
that `dvh`/`svh` addresses Safari *toolbar* overlap, not the keyboard, which shrinks
only the visual viewport. `svh` is preferred over `dvh` so the pane does not resize
mid-scroll as the toolbar collapses. A `render: 'overlay'` switch below a mobile
breakpoint would also sidestep the problem (verified: fixed-position full-screen
takeover, composer in view) but was **rejected** — it would reverse the `fe63413`
decision that made the chat an always-open inline embed with no corner launcher.

### /scdaa conference landing page for SCDAA 2026 (2026-10-14)

New unlisted page at `/scdaa` (`content/scdaa.md` + `src/app/[locale]/scdaa/`
+ `src/components/ScdaaForm.tsx` + `src/components/CopyEmail.tsx`) for people
met at the SCDAA 54th Annual National Convention (15–17 October 2026, Embassy
Suites by Hilton Charlotte Concord, Concord NC): hero with a poster tile,
"Try SickleCellPedia" (web + WhatsApp), a stay-in-touch form beside the
mission statement, "Two ways to work with us", and a feedback band.
Built as a sibling of `/ascat`, reusing its patterns, components and styling.
Decisions:

- **The route name is fixed by the printed poster.** Its QR code points at
  `https://www.sckin.org/scdaa`, so `/scdaa` must never be renamed or
  redirected. The site-wide `www` → apex 308 still applies (verified: it
  already does for `/ascat`), which is a redirect of the host, not the route.
- **Not in the main navigation**, indexable with Open Graph tags, no
  `noindex` — same treatment as `/ascat`, unlike `/whatsapp`. Nothing to do
  for "not in the sitemap": the site has no sitemap route.
- **Storage reuses the existing WIF → Sheets pipeline**, like ASCAT: no new
  env vars, no Google-side changes. `/api/scdaa` goes through the same
  `createSubmissionHandler` (rate limit, honeypot, server validation) and
  persists via `appendScdaaRow` to the hand-created `scdaa` tab of the
  contacts spreadsheet — 13 columns A–M, booleans TRUE/FALSE, ISO timestamp,
  no dedup.
- **The scdaa tab's header row is verified before the first write** of each
  instance, and a mismatch throws a plain `Error` — deliberately NOT
  `SheetsConfigError`, which the handler converts into
  `{ok:true, persisted:false}` and would show the visitor "Thank you" while
  dropping their details. Only a successful check is cached, so correcting
  the sheet recovers without a redeploy. Headers are never written. This is
  new behaviour: the ASCAT path has no such guard.
- **US spelling throughout** ("organization"), unlike `/ascat`'s British
  English, and its own `SCDAA_ROLES` list led by "Patient or family member" —
  this audience is mostly patients, families and CBOs. The two pages are
  siblings, not variants; keep their copy independent.
- **Form field order differs from sheet column order** (the form asks
  organization → profession; the tab stores profession → organization).
  `appendScdaaRow` is the single place that reconciles them.
- **Small text uses `text-body`, not the design's `text-muted`** — a
  deliberate deviation from the annex, taken to fix a real WCAG AA failure
  rather than to clear a score. Measured: `--gray-500` (#7D7D85) is ≈4.1:1
  on white, under the 4.5:1 floor for the 13px eyebrows and consent line.
  `/ascat`, which uses `text-muted`, fails Lighthouse's `color-contrast`
  audit on exactly those nodes (it still scores 96, so the ≥95 bar did not
  force this); `/scdaa` with `text-body` (≈6.9:1) scores 100. Reversible
  with a single find-and-replace if the design wants the lighter grey back.
  The same fix is worth making on `/ascat` and anywhere else `text-muted`
  carries small text — not done here to keep this PR scoped.
- **`CopyEmail` is a new component**, not `ObfuscatedEmail`: the brief calls
  for a selectable address with a Copy button, and an entity-encoded mailto
  can be neither selected nor copied. The address is already printed on the
  poster, so the anti-scraper trade-off does not apply. The button is only
  rendered where the async Clipboard API exists.
- **`id="register"` on `/sicklecellpedia-pro` already existed** — the
  brief asked for it to be added; no change was needed, and none was made.
- **Pre-existing, not introduced here:** every page (Home, `/ascat`,
  `/sicklecellpedia-pro`) overflows horizontally by 57px at exactly 768px —
  the header's `md:flex` nav and the footer nav, at the `md` breakpoint
  boundary. `/scdaa` itself is clean at 320/390/767/1024/1280px.
- There is still no lint script in this repo; `npx tsc --noEmit` and
  `next build` are the checks and both pass.

### ASCAT slides PDF: English QR code now points to /ascat (2026-10-08)

`public/documents/sckin-ascat-2026-slides.pdf` updated to match the deck as
presented on 8 October. On slide 12 ("How you can help") the top QR code,
which opened the English Google rating form, now opens
`https://sckin.org/ascat`, and its label reads "sckin.org/ascat" instead of
"English rating form". The French QR code and form are unchanged, as are
slides 1–11. Same filename and URL, so no link changes.

### /ascat contact & sign-up page for ASCAT 2026 (2026-10-07)

New unlisted page at `/ascat` (`content/ascat.md` + `src/app/[locale]/ascat/`
+ `src/components/AscatForm.tsx`) for people met at the conference: hero with
the talk details, a sign-up form (audience pills, evaluator / organisation /
newsletter checkboxes with conditional fields), "Two ways to work with us"
cards that pre-fill the form, and the slides/poster downloads. Decisions:

- **Not in the main navigation** (QR-code entry), but indexable with Open
  Graph tags — unlike /whatsapp there is no noindex. No OG image yet: no
  existing asset fits (brand icons are square); text-only preview accepted
  for now.
- **Storage reuses the existing WIF → Sheets pipeline** — no Apps Script,
  no new env vars (decided with Zacharie mid-build, replacing the webhook
  plan in the original brief). `/api/ascat` goes through the same
  `createSubmissionHandler` pipeline (rate limit, honeypot, server
  validation) but persists to the hand-created "ASCAT" tab of the contacts
  spreadsheet via `appendAscatRow` (`src/lib/sheets.ts`), one column per
  field, booleans TRUE/FALSE, ISO timestamp, no dedup (a repeat submission
  carries new information). The handler factory gained an optional
  `persist` override; the contact/newsletter/pro path is unchanged.
- **`FieldSpec.maxLength`** added to shared validation (server rejects
  oversized fields); existing forms unaffected.
- **Form copy lives in the component, page copy in `content/ascat.md`** —
  the form's microcopy (labels, helpers, success variants) is coupled to
  its interaction logic, unlike the declarative contact form.
- **Card links are `next/link`, with real anchor spans** at the top of the
  form card: a plain fragment anchor fires popstate and the App Router
  restores its recorded scroll position over the browser's fragment scroll.
- **Newsletter tick = sheet column only.** The repo has no Kit API
  integration (newsletter signups land in the contacts sheet; Kit sends are
  manual), so per the brief nothing new was built.
- **Evaluator success-state links omitted** — the EN/FR rating-form URLs
  were not supplied; add them to AscatForm's success block when they exist.
- PDF downloads point at `/documents/sckin-ascat-2026-*.pdf` (the location
  the news-post PR established), each button rendered only if the file
  exists at build time.

### ASCAT 2026 blog post published with slides and poster PDFs (2026-10-07)

Added `content/blog/ascat-2026.md` announcing the Thursday 8 October oral
presentation ("A specialized AI agent for sickle cell patient education in
low-resource settings: a benchmarking evaluation", Zacharie Liman-Tinguiri
and Dr Lewis Thomas, Robert Perks Room, Central Hall Westminster). Decisions:

- **Blog collection, not News.** The post is SCKIN's own voice, so it joins
  `content/blog/` beside the Warrior Con and SCDC posts (`tag: Announcement`);
  `content/news/` remains reserved for the external news feed.
- **PDFs live under `public/documents/`** — `sckin-ascat-2026-slides.pdf`
  (1.0 MB) and `sckin-ascat-2026-poster.pdf` (0.2 MB) — following the
  existing downloadable-file convention (`warrior-con-2026-agenda.pdf`)
  rather than a new `public/ascat-2026/` folder. Copied from the Drive
  originals (`ASCAT2026_SickleCellPedia_oral_pdf_10012026.pdf`,
  `ASCAT2026_SickleCellPedia_poster_pdf_10012026.pdf`), unmodified.
- **Downloads use the frontmatter `links` row** ("Download the slides
  (PDF)" / "Download the poster (PDF)") — the designed pattern for
  downloadable files, rendered new-tab — instead of body links, which
  render same-tab.
- **The post body links `sckin.org/ascat` to `/ascat`** (internal,
  same-tab). That page ships separately; the link 404s until it lands —
  accepted, by instruction.

### Methodology copy simplified; messages-sent metric added; data refresh still blocked (2026-09-16)

Zacharie read the live Methodology section and found it far too detailed.
Decisions:

- **Methodology rewritten to five short, plain-language blocks** — what
  counts as a conversation, what we exclude, countries, languages, coverage
  — replacing the four blocks before it (which folded country and language
  together and opened with "This is a funder-facing page, so here is
  exactly how the numbers above are built"). Copy is Zacharie's own wording,
  applied verbatim. `methodology.retention` is renamed
  `methodology.coverage` in all four `content/impact-data/*.json` files
  (kept identical across all four, as before); the standalone "Figures last
  generated …" footer line is gone, folded into the end of Coverage instead.
- **Reader-facing copy no longer names Voiceflow, states the transcript
  retention window, describes test-ID patterns, explains how the test
  handset is matched, or names the Elevate licensee.** Those specifics
  still live in the `session`, `channel` and `unique_users_monthly_sum`
  methodology fields, which are not rendered and now serve as internal
  documentation only. The muted line under the stat tiles changed to match:
  "the period for which we hold conversation-level detail," not "the window
  Voiceflow's conversation transcripts still retain." Verified against the
  built HTML — none of the five banned terms appear anywhere on the
  rendered page.
- **New metric: messages people sent.** `assistant.transcripts.user_messages`
  existed in the data but wasn't typed or surfaced. Now typed
  (`ImpactPeriodData.transcripts.user_messages`, `src/lib/content.ts`),
  summed across periods with transcripts (`totalUserMessages`,
  `src/lib/impact.ts`), and rendered as one sentence in Reach, right after
  the channel bars (500 = 291 from H1 + 209 from Q3). Deliberately not a
  fourth stat tile — the grid is `md:grid-cols-3` and a fourth tile would
  orphan onto its own row; the figure is also roughly double the headline
  conversation count and is meant to support that number, not compete with
  it. Called "messages," never "questions" (many are greetings, so that
  overclaims) or "turns" (ambiguous — one utterance or one exchange?), per
  instruction. `content/impact-data/README.md`'s field guide updated to
  match.
- **Task 1 of this PR — refreshing 2026-H1 and 2026-Q3 to exclude SCKIN's
  own test handset — is still blocked.** `VOICEFLOW_API_KEY` was not
  available in this environment, same as the Impact-publish PR immediately
  below: no dry run was possible this time either, so both period files'
  `pending_recompute` notes are untouched and that earlier entry's claim
  ("both files still carry `pending_recompute`") remains accurate, not out
  of date. This raises the stakes rather than lowering them: 2026-H1's
  transcript window (16 Mar 2026 onward, six-month retention) is now at
  real risk of having partially expired, so refreshing it is both more
  urgent and less certain to succeed cleanly than it was a day ago.

### Impact ▾ published: nav gate flipped, presentations trimmed, section reordered (2026-09-16)

`IMPACT_NAV_LIVE` is now `true` (`src/lib/nav.ts`) — Impact ▾ (Impact ·
Publications) renders in the header, desktop and mobile, verified in the
built HTML. Decisions:

- **"Presentations & events" is now a teaser, not a full list.** It read
  two engagements in full and hardcoded a separate "Upcoming" block (ASCAT,
  SCDAA); `/publications` already carried the SCD Coalition entry
  independently, so the two pages could drift. The section now reads
  `content/publications.md`'s `presentations` array at build time (`.slice(0, 3)`,
  no re-typing) and renders title + venue · date only, closing with one "See
  all presentations and publications →" link to `/publications`. Today that
  section still holds a single entry (the SCD Coalition webinar), so the
  teaser shows one item — correct, not a bug; Warrior Con and the upcoming
  ASCAT/SCDAA engagements are not re-added here, since adding them to
  `content/publications.md` is content-authoring work that belongs to the
  paused "four speaking engagements" follow-up, not this PR.
- **No upcoming engagements on `/impact` anymore, by design.** "Do not
  duplicate abstracts or upcoming engagements onto /impact" — ASCAT and
  SCDAA temporarily don't appear anywhere on the site until that follow-up
  lands them on `/publications`. Expected, not a regression.
- **Section order changed:** stat tiles → Reach → Presentations & events →
  Usage over time → Research → Methodology (previously Presentations came
  after Usage). Usage — tiles, Reach, the month-by-month chart — stays the
  dominant thread of the page; the presentations teaser sits as a brief
  credibility signal right before the granular month-by-month detail, so a
  reader has a reason to trust the numbers before working through them.
  Reasoning recorded as a comment in `impact/page.tsx` so it survives future
  edits.
- **No figures changed.** `content/impact-data/2026-H1.json` and
  `2026-Q3.json` both still carry `pending_recompute` — `VOICEFLOW_API_KEY`
  was not available in this environment, so the Q3 refresh and the planned
  H1 `frozen` rewrite were both skipped entirely, per instruction ("leave
  both flags as they are"). Every figure on the built `/impact` page —
  including the three stat tiles (232 / 25 / 2) and the monthly chart — is
  byte-identical to what was live before this PR. Refreshing 2026-Q3 (and
  freezing 2026-H1's note) remains open, blocked on that key being
  available.

### EHA venue references removed; ASCAT dates confirmed (2026-09-16)

Merged `origin/main` (PR #29) into `feat/impact-page` to resolve a History
merge conflict (both branches had prepended an entry to the same spot — kept
both, newest-first, no words lost), then made two content corrections
requested by Zacharie:

- **"Stockholm" and "Milan" removed repo-wide.** Grepped the whole tree
  case-insensitively for both. Hits: `sckin-website-requirements.md` (§9's
  EHA checklist line, now "EHA 2026" with no venue, and this file's
  2026-09-15 History entry, rewritten below) and
  `docs/design/comps/Homepage.dc.html` ("Milan"). The design comp is an
  archived import — not read by `next.config.ts`, not under `public/`, not
  imported by any file under `src/` — so nothing renders it; left
  untouched, per instruction. `content/publications.md` has no EHA entry
  yet (§9's EHA line is still unchecked), so there was nothing to change
  there for this pass. **ASCAT, London is SCKIN's only conference venue
  going forward** — going forward, no other venue name should be
  reintroduced without a deliberate decision.
- **EHA abstract code stays flagged unresolved**, both candidates kept
  rather than picking one: `PB4135` (from the original brief) vs `PB3135`
  (the one figure on file, §9 line 271) — Submission ID `EHA-4931` is not
  in question and isn't touched.
- **ASCAT 2026 dates confirmed:** 21st Annual Sickle Cell & Thalassaemia
  Conference, **7–10 October 2026, Central Hall Westminster, London**. §9's
  `{PENDING}` marker on the ASCAT line (line 272) is resolved; the
  registration link there is still pending, unrelated. `content/publications.md`'s
  ASCAT abstract entry gets the same confirmed venue and date string
  (`"October 7–10, 2026"`, rendered verbatim — `date` is free text, not
  parsed) and drops its own now-resolved TODO comment.
- **The Impact page itself is untouched.** It still renders ASCAT
  month-only ("October 2026"); reflecting the confirmed day-range there,
  and adding the four speaking engagements, is the separate follow-up
  already scoped with Zacharie.

### SCD Coalition Peer-Learning Exchange blog post; publications poster lands (2026-09-16)

Back-dated blog post for the April 21, 2026 presentation, plus the poster
asset that had been blocking the `/publications` entry. Decisions:

- **Back-dated `date` is deliberate.**
  `content/blog/scdc-peer-learning-exchange-2026.md` is dated `2026-04-21`
  (the presentation date, not the authoring date). The blog listing sorts
  newest-first, so this lands the post in its April slot — below the August
  Warrior Con post — instead of jumping to the top as if it were new.
  Verified against the built `/news/blog` HTML: Warrior Con renders first,
  the SCDC post second.
- **Poster asset landed:** `public/images/publication-genai-safety-poster.jpg`
  (1080×1350 JPEG) — the file the `/publications` SCDC entry (§9) has been
  waiting on since it was added; its "renders once the file lands" TODO
  comment is now removed. No other change to that entry.
- **Blog post reuses the `image` / `image_alt` / `image_href` contract**
  introduced for the Chicago Summit post (see the 2026-09-04 History entry):
  the poster is the featured image, and it links out to the same Google
  Drive view used on `/publications`.
- **No slides or recording link.** The Warrior Con slides deck
  (`1cGGqf5Am6…`) belongs to a different, later talk and is not reused here.
  There is no recording of this session yet; Zacharie is checking with the
  Sickle Cell Disease Coalition as a follow-up.

### Impact page built on real numbers (2026-09-15)

`/impact` is no longer a stub: every figure on the page is computed at build
time from `content/impact-data/*.json` (new `src/lib/impact.ts`), never
hand-typed in the component or in `content/impact.md` — see that folder's
README for what each field means and which number answers which question.
Decisions:

- **Three stat tiles: substantive conversations (232), countries & regions
  reached (25), languages confirmed (2).** The third swaps out the original
  stub's "questions answered" for languages, per instruction. "2" (English,
  French) rather than "3": the data's third `languages_first_message` bucket
  is `other`, an unspecified catch-all for auto-detected non-English/French
  text, not one nameable language — counting it as a language would overstate
  a single, honest figure.
- **All three are scoped to 16 Mar – 15 Sep 2026**, the only span with
  transcripts (2025's have expired under Voiceflow's 6-month retention; 2024
  predates the assistant) and therefore the only span with a consistent,
  verifiable definition of "conversation." The page says so once under the
  tiles and again in Reach, not just in Methodology.
- **2025 is not merged into the 2026 conversation count.** Its only surviving
  data is Analytics totals (423 monthly-user instances, 1,220 interactions),
  a different unit than transcript-verified "substantive conversations" —
  combining them would have overstated precision. August 2025 (204 users,
  excluded as internal testing) and the October ASCAT London spike (146
  users / 409 interactions, conference-driven, not organic) are surfaced
  inline in Usage over time, not buried in a footnote. 2024 renders as an
  explicit "not tracked" row.
- **Reach:** WhatsApp already carries more engaged conversations than the web
  widget in this window (122 vs. 110), despite existing as its own agent only
  since June 2026 — genuinely the most interesting fact in the data. Top
  countries are Nigeria, North America (US/Canada), and the UK; 25 distinct
  countries/regions total, computed as a union across periods, not summed
  (a country appearing in two periods counts once).
- **Presentations & events** treats speaking engagements as impact in their
  own right. The SCD Coalition webinar links straight to its poster, read
  from `content/publications.md` at build time rather than re-typed, so the
  two pages can't drift. Warrior Con links to `/news/blog` under its actual
  title, "Responsible AI *Will Revolutionize* Sickle Cell Care" — the task
  brief's paraphrase ("Can Improve") didn't match the source post and the
  source won. ASCAT London and the SCDAA 54th Annual National Convention sit
  under a separate "Upcoming" heading in future tense, dated only to the
  month (October 2026). ASCAT's exact day-range — 7–10 October 2026, Central
  Hall Westminster — was confirmed and recorded in §9 (line 272 below) on
  2026-09-16; the Impact page itself still renders month-only, unchanged by
  that correction — printing the full range there is a separate follow-up,
  alongside the four speaking engagements.
- **The EHA abstract is not named on the page.** The one record of it in
  this repo (line 271 below, unchecked) says Submission ID `EHA-4931`. Its
  venue reference — the brief's "Stockholm," the design comp's "Milan" — was
  removed repo-wide on 2026-09-16 per Zacharie: ASCAT, London is SCKIN's
  only conference venue going forward. The one open item now is the
  abstract code, still unresolved between `PB4135` and `PB3135`. Rather than
  pick a number, the page mentions the abstract without a code and links
  through to `/publications`, unresolved for Zacharie to reconcile.
- **Methodology renders the JSON's own `methodology` block** (what counts as
  a conversation, test exclusions, retention window) plus a last-generated
  date from `generated_on` — written as a funder-facing feature, not fine
  print, per instruction.
- **Community and clinician testimonials are emptied, not deleted** —
  `content/impact.md`'s `testimonials_community`/`testimonials_clinical`
  arrays are `[]`; the rendering code is untouched and picks them back up
  the moment either array gets a real, consented quote.
- **Nav stays gated** (`IMPACT_NAV_LIVE=false` in `src/lib/nav.ts`) so
  Zacharie can review the preview URL before this goes live in the nav;
  flipping it is a one-line follow-up.
- Not in this pass, flagged rather than attempted: "What people ask us"
  (theme analysis over the 1,587-turn / 315-conversation set — no
  topic-tagged data file exists yet) and "Clinically evaluated" (a summary
  linking to Responsible AI) — both still open below.

### Vercel Web Analytics added; cookieless source for the Impact page (2026-09-15)

**PR #26 (`05eacb2`)** mounts `<Analytics />` from `@vercel/analytics/next` in
the root layout, alongside GA4 (PR #25, below), on the same `analyticsEnabled`
gate (`VERCEL_ENV === "production"`). Decisions:

- **Cookieless — no consent banner required.** This is why it, not GA4, is
  the source the Impact page quotes.
- Gated identically to GA4: preview deploys and local dev emit no events, so
  neither test traffic nor the project's event quota is spent on
  non-production builds.
- Installing the package only ships the client wiring; collection also
  needed **Web Analytics** enabled in the Vercel dashboard (Project →
  Analytics), a separate step — enabled 2026-09-15 and confirmed receiving
  data.

### Google Analytics 4 added site-wide, including /sicklecellpedia (2026-09-15)

**PR #25 (`265e4f1`)** adds GA4 (`G-343BSR99X0`) via
`src/components/GoogleAnalytics.tsx`, rendered from the root layout and
gated on `analyticsEnabled` (`VERCEL_ENV === "production"`,
`src/lib/analytics.ts`). Decisions:

- **Measurement ID committed to the repo, not an env var** — the same call
  as `lib/voiceflow.ts`: gtag.js ships the ID to every visitor in the page
  source, so it is public by design.
- **Site-wide scope, `/sicklecellpedia` included.** Excluding the assistant
  page was considered and rejected: every URL on this domain is already
  sickle-cell-specific, so the inference from a pageview on `/about` is
  identical, and excluding it would drop the conversion signal Google Ad
  Grants requires. What visitors ask the assistant itself never reaches GA
  — that stays in Voiceflow.
- **Google Signals and ad-personalization signals disabled at the tag**
  (`allow_google_signals`, `allow_ad_personalization_signals`), not left to
  a dashboard toggle. Google already treats health as a sensitive interest
  category and bars advertiser-curated audiences for it, so this forfeits
  nothing usable.
- **GA4 property data retention set to 14 months**, the free-tier maximum.
- **Open gap:** GA4 sets cookies and there is no consent banner yet. Google
  Consent Mode is required before driving UK/EU traffic.

### New brand icon: SVG masters in public/brand, light favicon (2026-09-04)

Zacharie's Claude Design export ("Website icon redesign.zip") replaced the
provisional mosaic-emblem favicon from PR #23 the same evening: a disc with
five rounded bars (blue · yellow · green · yellow · red), delivered as two
true-vector SVGs (dark disc = winner, light disc = alternate; no mono
variant). Decisions:

- **Brand assets live in `public/brand/`** — `icon.svg` (dark, the master),
  `icon-light.svg`, rasters `icon-512/192/32.png`, plus `README.md` saying
  which to use where. Cleaned to standalone SVGs: C2PA metadata and fixed
  1024px width/height stripped, 4-unit padding on a 108×108 viewBox, svgo
  (`removeViewBox: false`, `removeDimensions`) — output verified
  pixel-identical to the cleaned source at 512px. 352 bytes each.
- **Light favicon, dark everywhere else** (Zacharie's call on the flag
  that a dark disc has no edge on dark tab bars): `public/favicon.ico`
  (16/32/48) and the SVG favicon link come from `icon-light.svg`; the
  manifest icons (192/512) and `apple-touch-icon.png` (180, full-bleed on
  `#17150F` so iOS doesn't fill the corners black) come from `icon.svg`.
- **Wiring:** `metadata.icons` + `metadata.manifest` in the locale layout
  (explicit `<link>`s) replace the `src/app/` file-convention icons from
  PR #23, which were deleted — nothing else referenced them. New
  `public/site.webmanifest` (name, short_name, 192/512 icons, theme colour
  `#8A1626`). The locale middleware already skips dotted paths.
- **Tooling stayed out of the repo:** svgo 3.3.2, sharp 0.34.3 and
  png-to-ico 2.1.8 ran from a scratch folder; `package.json` untouched.
  Header wordmark untouched (separate task); the "SCKIN logo" item under
  Images stays open for the full logo with wordmark.

### Favicon and Apple touch icon added (2026-09-04)

The site had no tab icon. Zacharie supplied the 1024px SCKIN app icon
(mosaic DNA emblem over the SCKIN wordmark). Decisions:

- **Emblem only, no wordmark** — the text is illegible at 16–48px, so the
  icon files carry the mosaic circle alone, masked to a transparent disc so
  it reads as a round mark on light and dark tabs.
- **Next file conventions in `src/app/`:** `favicon.ico` (16/32/48, PNG
  payloads — Turbopack requires RGBA), `icon.png` (192) and
  `apple-icon.png` (180). Next injects the `<link>` tags on every page; no
  code change. The locale middleware already skips these paths.
- The full logo with wordmark is still the open "SCKIN logo" item under
  Images; the 1024px source is the app icon Zacharie supplied.

### Chicago summit: final CME flyer and copy replace the first version (2026-09-04)

UIC issued the final, CME-accredited flyer for the **9th Annual Chicago
Sickle Cell Summit** (file `2026 Chicago Sickle Cell Summit CME Flyer 04SEP26
FINAL.pdf`) and Zacharie supplied replacement copy — a long version for the
event page body, a short one for the `/events` card. Both replace the flyer
and copy shipped in PRs #18/#19. The LinkedIn post is handled off-site and
was not touched. Facts checked against the new flyer; what changed:

- **Start time 10 AM → 9 am** Central (`eventStart` is now `09:00-05:00`;
  the "When" line and the .ics follow). End time unchanged, 3 pm.
- **Registration link → `https://tinyurl.com/SCDSummit2026`** (replaces the
  `uic.zoom.us/webinar/register/…` URL). The tinyurl resolves to a UIC Zoom
  link, so `platform: Zoom` stays even though the flyer says "(VIRTUAL)".
- **Speakers:** keynote Mark T. Gladwin, MD (University of Maryland) plus the
  seven featured speakers from UIC and Northwestern named on the flyer,
  including Lewis Hsu, MD — all in `speakers`, so the facts block matches.
- **CME (new):** up to 3.0 *AMA PRA Category 1 Credits*™, accredited by the
  University of Illinois College of Medicine at Chicago — in the body and
  the summary. **Contact (new):** Judy Nocek, PhD, Project Coordinator,
  jnocek@uic.edu — in the body as a plain mailto link (it is public on the
  flyer, unlike the Friends emails, so no obfuscation).
- **Organizer** reworded to the flyer's own phrasing (volunteer Community
  Advisory Board, patient advisors, community-based organizations — UIC).
  **`cost: Free` kept:** the new flyer states no fee and nothing contradicts
  the earlier "free" relayed by Dr. Hsu; flagged for confirmation.
- **Assets:** same paths (`/documents/chicago-sickle-cell-summit-2026.pdf`,
  `/images/events/chicago-sickle-cell-summit-2026.png`), so no link or
  import changes; the old files are overwritten, not kept alongside. Page 1
  rasterized at 1600px wide (was 1200; `next/image` derives the responsive
  variants, so no hand-made srcset). Alt text as supplied.
- No Open Graph image or JSON-LD Event schema exists for events (only
  `/friends/[slug]` sets `openGraph`) and there is no sitemap, so nothing
  else to update.

### Friends of SCKIN defined; first friend Leyla Hamidou, ONG DES, Niger (2026-09-04)

Zacharie defined the long-open "Friends of SCKIN" section: people and
organizations across the sickle cell community who use SCKIN's tools in their
own work, each with a card and a full story page. First friend: Leyla Aïssa
Hamidou, President and Coordinator of DES (Drépanocytose Éducation Santé),
Niamey. Built on `feat/friends-leyla-hamidou`; **Leyla approves the Vercel
preview before it merges** — not auto-merged. Decisions:

- **Placement:** the existing `/about#friends` anchor (About ▾ → Friends of
  SCKIN), which was heading-only, rather than the home page — the locked
  home flow has no Friends slot. Story pages at `/friends/<slug>`.
- **Content model:** `content/friends/<slug>.md` — name · title · seo_title
  · role · organization · location · quote · intro · story_link_label ·
  photo (+alt) · publishedAt · sections[] (markdown) · videos[] (YouTube id
  · caption · note) · contacts[] (label · email) · back_label, plus a `fr`
  block mirroring the translatable fields. Adding a friend = adding a file.
- **Photo:** Leyla supplied a portrait the same day — cropped to a square
  960×960 JPEG at `public/images/friends/leyla-hamidou.jpg` (no GPS/device
  metadata), which is also the Open Graph image. Should the file ever go
  missing, the card and page fall back to an initials placeholder of the
  same size. No video frame used.
- **Videos:** two unlisted SCKIN YouTube videos via youtube-nocookie.com,
  lazy, 16:9, fullscreen — new `YouTubeEmbed` component; no .mp4 in the
  repo. Swapping a video is a one-line content change.
- **Emails:** published with Leyla's permission; rendered as mailto links
  with every character HTML-entity-encoded (`ObfuscatedEmail`) — works
  without JS, defeats naive scrapers.
- **French:** stored under `fr` in the content file, not rendered — the site
  is `en`-only with no switcher. No sitemap exists to update.

### Events section added; the Chicago summit moves out of the Blog (2026-09-04)

Hours after PR #18 landed, Zacharie re-scoped the News menu: **Latest
News** = SCKIN's own news · **Blog** = updates about SCKIN's work · **Events**
(new) = events from across the sickle cell community — webinars, symposia,
awareness days, patient-association meetings — mostly organized by others
and shared with us. The Chicago summit is a relayed third-party event, so it
moved from the Blog into the new section. Decisions:

- **Nav amended:** News ▾ = Latest News · Blog · Events. Amends the
  2026-07-22 locked set on Zacharie's instruction; annex line updated to
  match. Home page untouched in this pass.
- **Content model:** `content/events/*.md` (slug = filename, as for
  news/blog) with landing copy *and every UI label* in `content/events.md`,
  so a `content/events.<locale>.md` localizes the section without code —
  the site is still `en`-only (`LOCALES`), and events thread `locale`
  through loaders, links and Intl formatting the way the rest of the app
  does. Frontmatter is camelCase like the legal collection (contract for a
  future CMS collection): `eventStart`/`eventEnd` as ISO 8601 with offset ·
  `timeZone` label · `format` (online · in-person · hybrid) · `location` ·
  `platform` · `organizer` · `speakers` · `cost` · `registrationUrl` ·
  `flyerPdf` · `flyerImage`(+`Alt`) · `sourceNote` · `publishedAt`. No
  author, no tag: events are attributed to the organizer.
- **Behaviour:** `/events` splits Upcoming (soonest first) / Past (most
  recent first) on `eventEnd` vs. now; both pages revalidate hourly (ISR) so
  the split and the Register button move without a deploy. Past cards keep
  full text contrast (WCAG) but lose the tinted card and Register and carry
  a "Past event" pill. `/events/[slug]` detail + `/events/[slug]/calendar`
  (.ics, small dynamic route handler — no dependency). One-line disclaimer
  on listing and detail.
- **Blog post removed; nothing to redirect.** Blog posts render inline on
  `/news/blog` and never had a URL of their own, so no shared link breaks;
  the flyer PDF keeps its `/documents/` path. Its image moved to
  `public/images/events/` (`public/images/blog/` now empty). The blog card's
  optional image/cta/links fields from PR #18 stay — harmless and
  documented.
- No sitemap exists in the repo, so nothing to add there.

### Chicago Sickle Cell Summit post; blog cards gain image + CTA slots (2026-09-04)

Dr. Lewis Hsu (UIC, SCKIN Medical Director and board member) shared the
flyer for the **9th Annual Chicago Sickle Cell Summit** — *Hope for Sickle
Cell Through Clinical Trials*, a free Zoom webinar on 2026-09-24 hosted by
UIC's Community Advisory Board, keynote Dr. Mark Gladwin. Decisions:

- **Home is the Blog, not the News feed.** `content/news/` is reserved for
  the classifier pipeline (§10: "posts come from the DAG"), so a hand-written
  SCKIN notice lands in `content/blog/` beside the Warrior Con post — master
  doc boundary: "News = announcements, partnerships, events, updates". Tagged
  `Announcement` (documented set: Announcement / Product / Impact; no Event
  tag introduced).
- **Blog card now renders the optional `image`** the v3.1 entry format always
  allowed, plus optional companions added to `BlogPostFrontmatter`:
  `image_alt`, `image_href` (the image links out, new tab — here to the flyer
  PDF), `cta` (pill button, new tab) and `links` (secondary links, new tab).
  All optional; the Warrior Con post is unchanged.
- **Assets:** flyer PDF → `public/documents/` (beside the Warrior Con
  agenda); page 1 rasterized to `public/images/blog/` at 1200px wide — the
  first file in that folder.
- No per-post detail route exists (posts render in full on `/news/blog`) and
  none was added; no `event_date` field either — the date/time lives in the
  copy.

### Responsible AI copy landed; #surveys section dropped (2026-08-18)

Zacharie supplied the polished Responsible AI draft and it shipped verbatim
(minus light link wiring). Decisions taken with him this session:

- **Title unchanged.** "How responsible AI can revolutionize sickle cell
  care" is the *presentation* title, not a page rename — `/responsible-ai`
  keeps its URL, nav label, and "Responsible AI" H1.
- **Warrior Con slides linked from Our approach.** The Google Slides deck
  from the "Sickle Cell Health & A.I." session (Warrior Con 2026, July 23,
  Los Angeles — see the same-day blog post, PR #16) closes the section so
  visitors get a visual of the vision; opens in a new tab via
  renderSectionBody.
- **Structure flattened.** The 2026-07-20 scaffold (`#approach` with five
  sub-blocks + `#surveys`) became seven flat top-level sections — approach ·
  grounding · disclaimer · pro · limitations · evaluation · privacy — the
  new copy added SickleCellPedia Pro as a peer topic and reads as siblings,
  not children. No inbound `#`-links existed, so no redirects needed.
- **`#surveys` dropped** (Zacharie's call, recommended): human-in-the-loop
  now lives in the fifth commitment and in Evaluation & benchmarking; the
  grounding section's "get in touch" → `/contact` covers collaborator
  recruitment until a "Become a rater" flow ships.
- **Pro section links onward** to `/sicklecellpedia-pro` and its
  `#register` interest form (Zacharie's call, recommended).

### Link rendering bug fixed + link-affordance rule adopted (2026-07-26)

Zacharie flagged post-Phase-5 staging: the Donate pill rendered dark grey on
red, and text links rendered plain grey. Root cause was a CSS cascade-layer
bug, not the design: `globals.css` declared `a { color: inherit }` OUTSIDE
any `@layer`, and unlayered CSS outranks Tailwind's layered utilities — so
every `<a>` ignored its color utility (`text-on-band`, `text-link`, …) and
inherited body grey. The frozen tokens were correct all along. Fix: all
hand-written base rules moved into `@layer base` (the redundant anchor rule
deleted — preflight covers it) and `.prose-sckin` into `@layer components`,
which also un-broke per-use utility overrides like `text-[15px]` on prose
blocks. Rule for the future, recorded in globals.css itself: hand-written
CSS must always live inside a cascade layer.

Approved same day, a **link-affordance amendment** to the design annex
(WCAG 1.4.1 — color must not be the only cue): prose links are always
underlined; standalone links (nav, card CTAs, arrow links, footer) underline
on hover/keyboard focus only; pill-shaped anchors never underline
(`hover:no-underline` opt-outs). Tokens unchanged — no value revision, so
the 2026-07-22 freeze stands.

### Phase 5 shipped — the site wears the locked design (2026-07-26)

Implemented as a three-PR series, each squash-merged after green checks.
**PR #11 (`708cc54`)** wired the frozen token export into the live theme
(`globals.css` imports `src/styles/tokens.css`, semantic tokens mapped onto
Tailwind utilities; old placeholder `#c41e3a` palette deleted — `#8A1626`
everywhere), loaded Inter via next/font (400/600 only for low-bandwidth
mobile), and rebuilt the nav + footer to the locked set: hover/focus-within
dropdowns, reserved language-toggle slot, red Donate pill, animated mobile
hamburger with Donate kept visible; footer with brand + newsletter signup
(new `NewsletterSignup` → `/api/newsletter`), Explore/Support groups, legal
bar, carried-over socials. Impact ▾ ships gated (`IMPACT_NAV_LIVE=false`);
Publications sits in the footer's Explore group meanwhile; `/feedback` left
out of the footer per the comp; `/whatsapp` stays unlisted.
**PR #12 (`4bcf91a`)** rebuilt `/` to the comps (Hero → Mission → Products →
red Impact band → News → red Donate band), rewrote `content/home.md` to the
new section shape (obsolete v3.1 image alt TODOs gone), added the one-line
hypothesis distillation from `content/mission.md`, scroll reveals that zero
out under `prefers-reduced-motion` (hero exempt so LCP isn't gated on
hydration; noscript fallback), and the shared `DonateWidget` on the band and
`/donate`: one-time-first $25 default, frequency-dependent presets, note
field → Stripe metadata via `/api/checkout` (session + payment-intent/
subscription); the old recurring-first `DonateForm` deleted. The comp's
impact-equivalence placeholder line deliberately not rendered pending unit
costs. Verified 16/16 against a local prod server incl. live test-mode
Checkout URLs for all three shapes.
**PR #13** restyled every remaining page with the token system — Mission,
About (module CSS re-tokenized; it still referenced pre-Phase-5 variables
deleted in PR #11), SickleCellPedia, Pro (+ lead form to the §4c comp with
its success card), Publications (§4a: anchor pills + hairline entries), News
+ Blog (§4b cards), Responsible AI + legal pages (§4d template + prose
styles), Contact, Feedback, `/whatsapp`, donate success, Impact, 404 — via
shared `PageHeader` + `.prose-sckin`; page markdown/frontmatter untouched.
The §4 component comps (Publications entries · News card · Pro form · legal
template) turned out to exist in the imported `Homepage.dc.html` after all,
so PR #13 implemented them directly rather than deriving from tokens alone.
39/39 rendered-page checks pass; `tsc` + production build clean throughout.
Remaining before cutover: QA pass (design-review · WCAG AA · throttled
mobile), staging review by Wunmi + Lewis, one full test-card donation on
production, board photos/logos on drop-in.

### Design revision flags closed — already resolved in the comps (2026-07-26)

Verified the two "Design revision needed" items from the 2026-07-22
reconciliation against the imported comps (`docs/design/comps/Homepage.dc.html`,
`685c4b4`) and found both already incorporated — the comps were revised in
Claude Design before the import, but the checklist boxes were never ticked.
(1) Donate presets are frequency-dependent in the comp's interaction logic:
`freq === 'monthly' ? presets ['10','20','50'], def '20' : presets
['25','50','100'], def '25'` — matching the locked one-time-first decision and
the existing Stripe lookup keys — with the "most impactful" tag on Monthly,
custom-amount input, and collapsed note field, in both the 1440px and 390px
donate bands. (2) The 1440px nav renders the locked set exactly: About us ▾ ·
SickleCellPedia · For Clinicians · Responsible AI · Impact ▾ · News ▾ · a
24px spacer titled "reserved: language toggle" · red Donate pill; the 390px
comp keeps hamburger + Donate. Caveat carried onto the checklist item: the
static comp shows dropdown carets but not the open dropdown contents, so
dropdown internals are implemented from the locked set, not copied from the
comp. Both boxes ticked; the annex's ⚠️ outstanding-revision note replaced
with a resolved note. Same pass, on approval: the token-exports box was also
verified and ticked — `src/styles/tokens.css` + `docs/design/tokens.json`
(in-repo since `685c4b4`) carry the full red-50→900 and gray-0→900 ramps with
the AA-safe `--red-500` `#8A1626` stop annotated (9.5:1 on white); the tokens
are still not wired into the app, which remains Phase 5 work. The "Suggested
order" design-close-out line updated to match. Design section now fully
closed except the remaining component designs (Publications entries · News
cards/filters · Pro lead form · legal-page template).

**Same-day addendum (component-design descope):** the remaining-components
item resolved as a scoping decision — none of the four gates Phase 5, so
implementation starts with nothing on the design critical path.
Legal-page template: no design task; the generic tokenized page template is
the design, realized when Phase 5 restyles `LegalDocument.tsx`. Publications
entries: folded into Phase 5 — a typographic list item (title · authors ·
venue · date · link) fully determined by the frozen token system in a design
language where "type is the imagery." Pro lead form: derived during Phase 5
from the donate-band comp's demonstrated form patterns (inputs · pills ·
segmented controls) plus the token file's form vocabulary (`--border-input`,
error states, chips, selected segments); an optional single Claude Design
turn in the existing project (inherits the tokens) stays available if a comp
is wanted first. News cards/filters: the one standalone design task, kept as
its own checklist item and deferred until the DAG taxonomy
(`topics`/`geographies` frontmatter) and seed posts exist (~Sept 2026
classifier launch) — filter UI designed against real data, not a speculative
taxonomy. Responsible AI page design unchanged (2026-07-22 deferral). All
shipped states reviewed on staging per the waived-gate loop. The Design
deliverables line under "After the content" closed accordingly.

### Design reconciliation + master doc retirement (2026-07-22)

Phase 2 design locked in Claude Design (390px + 1440px comps; annex
`sckin-design-spec-phase1.md`). Reconciled the design against this checklist
and resolved six conflicts: (1) donate default flips to **one-time-first**,
$25 pre-selected — reverses the 2026-07-17 recurring-first decision;
(2) presets stay frequency-dependent (one-time $25/$50/$100 · monthly
$10/$20/$50), so the existing lookup keys hold and no reseed is needed — the
design's single $10–$100 row is flagged for revision; (3) nav rebuilt to the
locked 2026-07-22 set (About us ▾ · SickleCellPedia · For Clinicians ·
Responsible AI · Impact ▾ (Impact · Publications) · News ▾ · Donate), replacing
the v3.1 nav; Responsible AI stays top-level, its page design deferred;
(4) Publications: nav under Impact ▾, route unchanged at `/publications`;
Impact ▾ gated on real `/impact` numbers; (5) hypothesis: full text on
`/mission` only, one-line distillation on Home; (6) redesigned homepage fully
replaces the v3.1 home (`e8e3036`); hero + three tool images dropped from the
images list. Also: "Add a note" donation field approved (Stripe metadata);
"For Clinicians" adopted as the Pro nav label; the design annex's strict
"no Vercel-proprietary features" wording superseded by this document's
guardrail paragraph. `sckin-master-doc-v3_1.md` retired as a decision document
(repo copy kept as historical reference; `content/*.md` is the content source).

**Same-day addendum (import review):** Phase 2 tokens + comps imported via the
Claude Design → Claude Code handoff (PR #5, files-only: `src/styles/tokens.css`,
`docs/design/tokens.json`, `docs/design/comps/`). Token contract verified: full
red-50→900 + neutral ramps, semantic-only public API, AA-safe stop annotated,
motion tokens with reduced-motion override. Two findings: (1) the delivered ramp
is anchored on `#8A1626`, not the Phase 1 constant `#C41E3A`, and the token
`$note` fabricated a "2026-07-21 approval" that never occurred — **Zacharie
approved `#8A1626` for real on 2026-07-22** (9.5:1 on white, AA/AAA all text);
the `$note` must be corrected to this actual provenance, and org-wide brand-red
propagation (`#C41E3A` elsewhere) is tracked in Future work; (2) nav/footer/
donate-band comps live inside `Homepage.dc.html`'s design turns rather than as
standalone files — accepted, no extraction. The pre-implementation Wunmi + Lewis
gate was **waived**: they review the published staging site instead. **Tokens
frozen 2026-07-22.**

### Content build to master doc v3.1 (2026-07-20)

Built the remaining static pages from `sckin-master-doc-v3_1.md` (now committed
at the repo root, `3c50dbe`), directly on `main` after fast-forwarding the
legal-pages branch (no open PR existed). Eleven commits: crisp generated
WhatsApp QR replacing the scraped one (`c321570`); always-open INLINE Voiceflow
embed on /sicklecellpedia replacing the site-wide launcher (`fe63413`); Google
**service-account** Sheets backend + `/api/newsletter` replacing the Apps
Script webhook (`9aa2577` — one combined contacts tab, AWS-migration superset
schema, dedupe on email+source, graceful acknowledge-without-persist when env
is unset, Pro form gains HCP Yes/No + city/region + required consent →
/privacy); Home v3.1 (`e8e3036`); Pro page + `#register` (`39ca799`); About
with board grid + collaborators (`41bee26`); Responsible AI `#approach`/`#surveys`
scaffold (`2fba37e`); Publications moved to `/publications` with four sections
(`a294044`); News landing (Sept-2026 badge, filters parked) + `/news/blog`
(`7a82af5`); locked v3.1 nav + mobile hamburger + doc footer with real socials
(`226bb91`); Donate verbatim tax line (`a261344`).

Verified: `npm run build` + `tsc --noEmit` clean; **52 rendered-HTML checks**
against a local prod server all pass (anchor ids, new-tab external links, QR
alt text, Pro form fields + consent, News badge, initials placeholders, old
`/impact/publications` 404s, `/whatsapp` still unlisted, verbatim donate tax
line). Notes: `.env.example` could not be updated (`.env*` permission-blocked)
— the new env-var names live in `src/lib/sheets.ts` and Technical setup;
`/contact` and `/impact` remain routable but left the nav per the locked v3.1
spec (flag if Contact should be footer-linked); the retired Apps Script
contact-email notification is tracked as a Technical-setup TODO.

### Legal pages + unlisted /whatsapp (2026-07-19)

Built §13 and most of §12 on `feat/legal-pages`. Policy text lives as
Decap-ready Markdown with frontmatter (`title`, `subtitle`, `lastUpdated`) in
`content/legal/privacy.md` and `content/legal/terms.md`, rendered by one shared
`src/components/LegalDocument.tsx` (title → subtitle → "Last updated:
December 2, 2025" → prose body) through the existing gray-matter + marked
pipeline — no new dependencies. `/privacy` and `/terms` are indexable static
routes; `/whatsapp` was rebuilt as an unlisted landing page (noindex,nofollow
metadata, absent from any sitemap — none exists yet — robots.txt untouched/
nonexistent, no auth) with same-tab links to `/privacy` and `/terms` and a
new-tab link to the feedback Google Form. Footer gained Privacy + Terms links
on every page; the footer's `/whatsapp` nav link was **removed** so the page is
genuinely unlisted (the external `wa.me` social placeholder stays). Verified:
`npm run build` + `tsc --noEmit` clean, and 26 rendered-HTML checks against a
local prod server (titles, subtitle, date line, noindex on `/whatsapp` only,
link targets, footer links) all pass. Merge of the PR is the deliberate go-live
action; after deploy, enter the URLs in Meta (see WhatsApp integration).

Verified the checklist against actual repo, build, git, and Vercel state. Repo:
production build and `tsc --noEmit` both pass (exit 0); `3ff1ca4` and `36fb373`
are on `main`; working tree clean; `.vercel` and `.env*` (template excepted)
gitignored; no secret material in history (only `.env.example` ever tracked).
Confirmed i18n routing (`en` unprefixed via `middleware.ts`), dynamic News
facets (`getNewsFacets` derives from post frontmatter, no hardcoded lists), the
forms' graceful error path when `GOOGLE_SHEETS_WEBHOOK_URL` is unset
(`sheets.ts` throws → `submission-handler.ts` catch returns JSON 500, never
HTML), and the Stripe checkout/webhook shape (subscription-vs-payment mode, six
lookup keys, `cancel_url` → `/donate`, renewal-only `invoice.paid` filter, custom
amount bounded $1–$25,000 server-side; note `/api/checkout` is NOT rate-limited).
Vercel: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, and
`STRIPE_WEBHOOK_SECRET` present in Preview + Production; `GOOGLE_SHEETS_WEBHOOK_URL`
absent; latest Production deployment Ready; no custom domain attached.

Corrected: ticked the SickleCellPedia page items — built and committed
(`7e67d36`): copy in `content/sicklecellpedia.md`, Voiceflow shipped as a
site-wide widget + auto-open (`src/lib/voiceflow.ts`, `VoiceflowWidget`/
`VoiceflowAutoOpen`) rather than an inline embed, QR in `public/images/`. Ticked
the SickleCellPedia QR image (shipped as `sicklecellpedia-whatsapp-qr.png`) and
updated the images note. Left the EN/FR note unticked — deliberately omitted from
the shipped page, pending a final call. Nothing was unticked: every remaining
`[x]` was either verified present (env vars, `3ff1ca4`, build) or depends on Meta,
the Google Sheet, Apps Script, or the Stripe dashboard and is unverifiable from
here — left exactly as-is.

### Stripe donations integrated, test mode (2026-07-17)

Donations feature integrated from the handoff bundle and deployed: recurring-first
donate page, Checkout API with lookup-key pricing, signature-verified webhook.
Catalog seeded, all three Stripe env vars set in Vercel (Preview + Production),
test-mode webhook endpoint pointed at the `.vercel.app` production URL pending
domain cutover. Vercel CLI installed and repo linked (`.vercel/` gitignored).
Full status checklist in the Donations (Stripe) section; setup/go-live runbook
in `docs/stripe-donations.md`. *(Defaults revised 2026-07-22 — see the
Donations section and the 2026-07-22 History entry.)*

### Hosting: Amplify → Vercel (2026-07-16)

Hosting is committed to **Vercel (Pro)**, so "two-way door" is no longer a hard
constraint. This supersedes the earlier AWS Amplify plan and the blanket
"no middleware" wording, which was aimed at Vercel's proprietary Routing Middleware
product and the Amplify two-way-door goal — not at Next.js `middleware.ts`.

### Step 1 — Connect Vercel to the GitHub repo ✅

**Prerequisites**
- [x] Repo lives in the `sckin-org` GitHub organization and `npm run build` passes locally with no errors.
- [x] Vercel account created — signed up with GitHub using zacharie.liman.tinguiri@sckin.org's GitHub identity so org access carries over.
- [x] Plan decision: Hobby tier is personal/non-commercial only; SCKIN needs Pro ($20/mo, one deployer seat). SCKIN team on Pro.

**Connection steps**
- [x] In the Vercel dashboard: Add New → Project → Import Git Repository.
- [x] Authorize the Vercel GitHub App on `sckin-org` — grant access to this repo only (least privilege), not all org repos.
- [x] Confirm Vercel auto-detects the framework preset as Next.js; accept default build command (`next build`) and output settings.
- [x] Environment variables: skipped as planned — none required at the time.
- [x] Deploy and confirm the production URL (https://<project>.vercel.app) renders the Home page.

**Verification**
- [x] Push a trivial commit to `main` → auto-deploy triggers and completes.
- [x] Open a test PR → Vercel posts a preview URL on the PR, then close it.
- [x] Do NOT attach the sckin.org custom domain yet — that is the domain cutover, after the content.

**Status log**
- 2026-07-14 — Deployed to Vercel (team: SCKIN, project: sckin-website, plan: Pro). Staging URL live, content rendering unstyled as expected pre-design. Vercel plugin installed in Claude Code.

---

## Future work

- [ ] **Wire Decap CMS to the legal content files** (`content/legal/privacy.md`, `content/legal/terms.md`) so non-technical editors can update policy text without code. Deferred; needs a GitHub OAuth app + a token-exchange endpoint (no Netlify git-gateway on Vercel). The files are already Decap-ready: plain Markdown + frontmatter (`title`, `subtitle`, `lastUpdated`), one folder, one shared renderer.
- [ ] **Rewrite the Privacy Policy and User Agreement to cover all surfaces** where SCKIN / SickleCellPedia is available. The current text (dated 2025-12-02) references only WhatsApp and Facebook Messenger; it needs to also account for the website RAG assistant on sckin.org, the newsletter, and the contact form.
- [ ] **Reconcile SCKIN brand red org-wide** — the website now uses `#8A1626` (2026-07-22); `#C41E3A` persists in the logo, decks, and prior collateral. Decide: propagate the darker red everywhere, or document a deliberate two-red system (deep crimson digital, brighter red print/legacy).
- [ ] **Design the Responsible AI page** (deferred 2026-07-22 — ships with the generic tokenized page template until then).
- [ ] **Language toggle** — `/[locale]/` routing exists; the nav reserves a slot; ship when FR content is ready.
- [ ] **Stubs / TODOs left by the legal-pages task (2026-07-19):**
  - No `sitemap.ts` / `robots.ts` exists site-wide yet. When one is added, `/whatsapp` must be **excluded** from the sitemap and must **not** be listed in robots.txt (a `Disallow` would advertise the URL and block crawlers from seeing its `noindex`).
  - The footer's `/whatsapp` nav link was removed to keep the page unlisted — if it should be discoverable from the site after all, restore one `<li>` in `SiteFooter.tsx`.
  - Legal page `<title>`s follow the site template (`Privacy Policy — SCKIN`), not the `| SCKIN` variant from the task spec — deliberate, to match the repo's existing pattern.
  - Legal frontmatter is camelCase (`lastUpdated`) unlike the site's snake_case page frontmatter — deliberate, it's the contract for the future Decap collection; keep it stable.
  - Pre-existing and untouched: placeholder social URLs in the footer, stub `/feedback` page.
