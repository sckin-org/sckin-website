import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { articleAnchors, type Article, type ArticleRecord } from "@/lib/articles";
import { coverUrl, facetSlug, sortBooks, type Book } from "@/lib/books";
import type { StoryType } from "@/lib/news-api";

/**
 * Content loader for SCKIN.
 *
 * Every page is a Markdown file in `content/` with YAML frontmatter:
 * structured fields go in the frontmatter, prose goes in the body. This module
 * reads those files, parses the frontmatter, and renders the body to HTML.
 *
 * Frontmatter shapes below are the contract between the Markdown files and the
 * page components. When you add a field to a `content/*.md` file, add it here.
 */

const CONTENT_DIR = path.join(process.cwd(), "content");

/* -------------------------------------------------------------------------- */
/* Shared / primitive shapes                                                  */
/* -------------------------------------------------------------------------- */

export interface Cta {
  label: string;
  href: string;
}

interface FrontmatterBase {
  title: string;
  nav_label?: string;
  meta_description?: string;
}

/** A parsed content file: typed frontmatter + raw body + rendered HTML. */
export interface Doc<T extends FrontmatterBase> {
  slug: string;
  frontmatter: T;
  body: string;
  html: string;
}

/* -------------------------------------------------------------------------- */
/* Page-specific frontmatter shapes                                           */
/* -------------------------------------------------------------------------- */

/** Home — the locked 2026-07-22 design: Hero → Mission → Products → Impact
 * band → News → Donate band. The newsletter signup lives in the footer. */
export interface HomeFrontmatter extends FrontmatterBase {
  hero: {
    overline: string;
    headline: string;
    /** Second headline line, rendered in brand red. */
    headline_accent: string;
    subhead: string;
    cta: Cta;
    secondary_cta: Cta;
  };
  mission: {
    eyebrow: string;
    /** Verbatim mission statement — must match /mission. */
    statement: string;
    body: string;
    /** One-line hypothesis distillation (full text lives on /mission). */
    hypothesis: string;
    pillars: Array<{ title: string; body: string }>;
    cta: Cta;
  };
  products: {
    eyebrow: string;
    items: Array<{
      name: string;
      /** Status pill, e.g. "In development" — Pro only. */
      tag?: string;
      description: string;
      cta: Cta;
    }>;
  };
  impact: {
    eyebrow: string;
    stats: Array<{ figure: string; caption: string }>;
    goal: { tag: string; figure: string; caption: string };
    source: string;
  };
  news: {
    eyebrow: string;
    name: string;
    intro: string;
    badge?: string;
    items: Array<{ date: string; headline: string }>;
    all: Cta;
  };
  donate: {
    headline: string;
    body: string;
    closing: string;
  };
}

export interface Testimonial {
  quote: string;
  name: string;
  role?: string;
  institution?: string;
  country?: string;
  image?: string;
}

export interface ImpactFrontmatter extends FrontmatterBase {
  hero: {
    headline: string;
    subhead: string;
  };
  /* No `stats` field: the figures on /impact must come from
   * content/impact-data/*.json at build time (see getImpactData below), not
   * from hand-typed frontmatter, so the stat tiles are computed in
   * src/app/[locale]/impact/page.tsx instead. */
  testimonials_community?: Testimonial[];
  testimonials_clinical?: Testimonial[];
}

export interface MissionFrontmatter extends FrontmatterBase {
  vision?: string;
  mission?: string;
  hypothesis?: string;
  /** "What this looks like in practice" — narrative scenarios. */
  practice?: {
    heading: string;
    intro?: string;
    cases: Array<{ title: string; description: string }>;
    note?: string;
  };
  /** Closing statement + calls to action. */
  closing?: {
    statement: string;
    ctas?: Cta[];
  };
}

/** A sub-block inside an anchor section (e.g. Our vision / Our mission). */
export interface AboutSubsection {
  heading: string;
  /** Markdown — rendered via renderSectionBody. */
  body?: string;
}

export interface BoardMember {
  name: string;
  role?: string;
  linkedin?: string;
  /** Path under public/, e.g. /images/team/team-….jpg. May not exist yet —
   * pages fall back to an initials placeholder (see publicFileExists). */
  photo?: string;
  /** Markdown. Absent = intentionally blank — render nothing, no placeholder. */
  bio?: string;
  /** Extra external links (e.g. Google Scholar), rendered after LinkedIn. */
  links?: Cta[];
  /** Renders instead of a bio; points the card at the Our Founder section. */
  founder_link?: Cta;
}

export interface Collaborator {
  name: string;
  url?: string;
  /** Path under public/images/logos/ — may not exist yet (name-only fallback). */
  logo?: string;
  /** Markdown; RED carries FR then EN "(Translated by AI)" paragraphs. */
  description?: string;
  status?: string;
  collaboration?: string;
}

export interface AboutSection {
  id: string;
  heading: string;
  /** Markdown — rendered via renderSectionBody. */
  body?: string;
  subsections?: AboutSubsection[];
  members?: BoardMember[];
  collaborators?: Collaborator[];
}

export interface AboutFrontmatter extends FrontmatterBase {
  sections: AboutSection[];
}

/**
 * One way to reach SickleCellPedia (web / WhatsApp / Messenger). `body` is
 * Markdown so the copy can carry its links inline — see renderAccessBody.
 */
export interface AccessChannel {
  id: string;
  heading: string;
  body: string;
  image?: string;
  image_alt?: string;
}

export interface SicklecellpediaFrontmatter extends FrontmatterBase {
  intro?: string;
  /** Heading over the non-web channels ("Other ways to reach SickleCellPedia"). */
  access_heading?: string;
  access?: AccessChannel[];
  /** Bilingual note — SickleCellPedia (English) / DrepanoPedia (French). */
  note?: string;
}

export interface FormField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
  /** Optional link rendered after the label (e.g. consent → Privacy Policy). */
  link?: { label: string; href: string };
}

export interface SicklecellpediaProFrontmatter extends FrontmatterBase {
  /** One-line value prop for HCPs — empty until supplied (TODO in content). */
  tagline?: string;
  intro?: string;
  status?: string;
  features?: Array<{ name: string; description: string }>;
  /** "Register your interest" — rendered at the #register anchor. */
  register?: {
    heading: string;
    subtext?: string;
  };
  form?: {
    submit_label?: string;
    confirmation?: string;
    fields: FormField[];
  };
}

/**
 * /scdaa — conference landing page for the SCDAA 54th Annual National
 * Convention (content/scdaa.md). The poster's printed QR code points at
 * https://www.sckin.org/scdaa, so this route name is fixed: it must never
 * redirect. Like /ascat it is absent from the navigation but indexable.
 *
 * US spelling throughout ("organization") — the audience is American,
 * unlike /ascat's British-English copy. Keep the two pages' wording
 * independent; they are siblings, not variants.
 */
export interface ScdaaFrontmatter extends FrontmatterBase {
  hero: {
    eyebrow: string;
    headline: string;
    body: string;
    poster_cta: Cta;
    form_link: Cta;
    poster: {
      eyebrow: string;
      title: string;
      authors: string;
      /** Convention name, dates, venue and city on one line. */
      convention: string;
      open_label: string;
    };
  };
  try: {
    heading: string;
    intro: string;
    cards: Array<{ title: string; body: string; cta: Cta }>;
  };
  form: {
    heading: string;
    mission: { eyebrow: string; statement: string; body: string };
  };
  involve: {
    heading: string;
    cards: Array<{
      eyebrow: string;
      title: string;
      body: string;
      /** Shown as selectable text with a Copy button, above the CTA. */
      email?: string;
      cta: Cta;
    }>;
  };
  feedback: {
    heading: string;
    body: string;
    email: string;
    cta: Cta;
  };
}

export interface ContactFrontmatter extends FrontmatterBase {
  hero: {
    headline: string;
    subhead: string;
  };
  /** Deflection block, rendered above the form: steers disease questions to
   * the chatbot rather than the inbox. */
  deflect?: {
    heading: string;
    body: string;
    cta: Cta;
  };
  form: {
    heading?: string;
    submit_label?: string;
    confirmation?: string;
    fields: FormField[];
  };
  schedule?: {
    heading: string;
    body: string;
    cta: Cta;
  };
  direct?: {
    email?: string;
    facebook?: string;
    linkedin?: string;
  };
}

/**
 * /ascat — contact & sign-up page for people met at ASCAT 2026
 * (content/ascat.md). Deliberately absent from the main navigation: visitors
 * arrive from the conference QR code or sckin.org/ascat. Indexable (unlike
 * /whatsapp) so the link previews well when shared.
 */
export interface AscatFrontmatter extends FrontmatterBase {
  hero: {
    eyebrow: string;
    headline: string;
    body: string;
    linkedin: Cta;
    try_link: Cta;
    talk: { label: string; title: string; meta: string };
  };
  form: { heading: string };
  involve: {
    heading: string;
    cards: Array<{
      eyebrow: string;
      title: string;
      body: string;
      cta_label: string;
      /** Matched by AscatForm's #form-<intent> hash pre-selection. */
      intent: "evaluator" | "organisation";
    }>;
  };
  /** PDF hrefs are paths under public/ — each button renders only if its file
   * exists at build time (publicFileExists), so the page can ship in any
   * order relative to the branch that adds the files. */
  slides: {
    heading: string;
    body: string;
    slides: Cta;
    poster: Cta;
  };
}

/**
 * /evaluations — sign-up page for medical professionals rating SickleCellPedia
 * answers (content/evaluations.md). Not in the main navigation; reached from
 * print QR codes and referral links (?ref=). The rating-form links live in
 * src/lib/form-specs.ts beside the language options they are keyed by.
 */
export interface EvaluationsFrontmatter extends FrontmatterBase {
  hero: {
    headline: string;
    subtitle: string;
    /** One inline-Markdown string per paragraph (see renderAccessBody). */
    intro: string[];
  };
  criteria: {
    heading: string;
    /** Rendered "term: definition" — both verbatim from the study protocol. */
    items: Array<{ term: string; definition: string }>;
  };
  form: { heading: string };
  reference: {
    /** Inline Markdown; the DOI link opens in a new tab. */
    citation: string;
    /** Path under public/ — rendered only if the file exists at build time. */
    poster: Cta;
  };
}

export interface ResponsibleAiFrontmatter extends FrontmatterBase {
  sections: AboutSection[];
}

/** One entry: Title · Authors/Presenter · Venue · Date · Link (+ optionals). */
export interface PublicationEntry {
  title: string;
  people?: string;
  venue?: string;
  date?: string;
  description?: string;
  /** e.g. "Accepted as Oral (forthcoming)". */
  status?: string;
  /** External link — rendered new-tab. */
  link?: Cta;
  /** Optional thumbnail under public/ — may not exist yet (skipped if so). */
  image?: string;
  image_alt?: string;
}

export interface PublicationsFrontmatter extends FrontmatterBase {
  intro?: string;
  /** Four sections: Presentations · Publications · Abstracts · Other Contributions. */
  sections?: Array<{
    id: string;
    heading: string;
    /** Markdown note under the heading (e.g. the Globinoscope source line). */
    note?: string;
    entries: PublicationEntry[];
  }>;
}

/** /news copy + every UI label the News pages render (content/news.md). The
 * stories themselves come from the pipeline's API: src/lib/news-api.ts. */
export interface NewsLandingFrontmatter extends FrontmatterBase {
  intro: string;
  /** "In development" badge and note, shown while News is off. */
  status: string;
  empty_off: string;
  /** News is on, but there are no stories at all / on this ?page=. */
  empty: string;
  empty_page: string;
  /** The API failed and there is no earlier copy to show. */
  unavailable: string;
  /** Teaser linking the Blog subpage. */
  blog?: { heading: string; body?: string; cta: Cta };
  /** Browser title of a story: `{publisher}` slot, the date is appended. */
  story_title: string;
  story_title_no_publisher: string;
  archived: { title: string; body: string };
  story_unavailable: { title: string; body: string };
  labels: {
    opinion: string;
    promotional: string;
    ai: string;
    ai_edited: string;
    /** `{publisher}` slot. */
    read_original: string;
    read_original_no_publisher: string;
    topics: string;
    credit: string;
    also_covered: string;
    back: string;
    first_page: string;
    pagination: string;
    newer: string;
    older: string;
    /** `{page}` and `{total}` slots. */
    page_of: string;
  };
  /** Display name per story type in the API contract. */
  story_types: Record<StoryType, string>;
}

/** /news/blog landing copy (content/blog.md). */
export interface BlogLandingFrontmatter extends FrontmatterBase {
  intro?: string;
  empty?: string;
}

/**
 * A Blog post (content/blog/*.md) — SCKIN's own voice, authored later in the
 * /admin CMS. Entry format per master doc v3.1: title · author · date · body ·
 * optional image · optional tag (Announcement / Product / Impact).
 */
export interface BlogPostFrontmatter extends FrontmatterBase {
  date: string;
  author?: string;
  summary?: string;
  tag?: string;
  /** Featured image — path under public/, e.g. /images/blog/….png. Skipped at
   * render time if the file is missing (see publicFileExists). */
  image?: string;
  image_alt?: string;
  /** Where the featured image links (e.g. the full flyer PDF) — new tab. */
  image_href?: string;
  /** Primary call to action (e.g. "Register on Zoom") — pill button, new tab. */
  cta?: Cta;
  /** Secondary links beside the CTA (e.g. "Download the flyer (PDF)") — new tab. */
  links?: Cta[];
}

export type EventFormat = "online" | "in-person" | "hybrid";

/**
 * A community event (content/events/*.md) — third-party webinars, symposia,
 * awareness days and patient-association meetings relayed by SCKIN (News ▾ →
 * Events, added 2026-09-04). Attributed to the organizer and `sourceNote`,
 * never to a SCKIN author: no author/tag fields by design. Slug = filename,
 * as for the blog. Fields are camelCase like the legal collection — they are
 * the contract for a future CMS collection, keep them stable.
 */
export interface EventFrontmatter extends FrontmatterBase {
  summary: string;
  /** ISO 8601 with UTC offset, e.g. 2026-09-24T10:00:00-05:00. The wall-clock
   * part is what visitors see; the offset makes upcoming/past and .ics exact. */
  eventStart: string;
  eventEnd: string;
  /** Human label shown after the time, e.g. "Central Time". */
  timeZone: string;
  format: EventFormat;
  location?: string;
  /** e.g. "Zoom". */
  platform?: string;
  organizer: string;
  speakers?: string[];
  /** e.g. "Free". */
  cost?: string;
  /** Rendered as the Register button (new tab) until the event is past. */
  registrationUrl?: string;
  /** Paths under public/: the flyer PDF (documents/) and its page-1 image
   * (images/events/). Image is skipped at render time if the file is missing. */
  flyerPdf?: string;
  flyerImage?: string;
  flyerImageAlt?: string;
  /** Who shared it with SCKIN, e.g. "Shared with SCKIN by board member …". */
  sourceNote?: string;
  /** ISO date (YYYY-MM-DD) the listing went up; also the .ics DTSTAMP. */
  publishedAt: string;
}

/** /events landing copy + every UI label the Events pages render
 * (content/events.md — a content/events.<locale>.md localizes the section). */
export interface EventsLandingFrontmatter extends FrontmatterBase {
  intro?: string;
  /** "A listing here does not mean SCKIN organizes or endorses the event." */
  disclaimer: string;
  upcoming_heading: string;
  past_heading: string;
  /** Empty-state line when nothing is upcoming. */
  empty: string;
  labels: {
    register: string;
    flyer: string;
    calendar: string;
    past: string;
    details: string;
    back: string;
    when: string;
    where: string;
    format: string;
    organizer: string;
    speakers: string;
    cost: string;
  };
  formats: Record<EventFormat, string>;
}

export interface FriendSection {
  heading: string;
  /** Markdown — rendered via renderSectionBody. */
  body: string;
}

export interface FriendVideo {
  /** YouTube video id (works for unlisted videos). */
  youtube_id: string;
  caption: string;
  /** Duration / language line, e.g. "3 min 10 s · in Hausa with English subtitles". */
  note?: string;
}

export interface FriendContact {
  label: string;
  /** Published with the owner's permission; rendered obfuscated. */
  email: string;
}

/** The translatable part of a friend's story — the `fr` block mirrors it. */
export interface FriendStory {
  /** Full page title, e.g. "Turning the ordeal into commitment: …". */
  title: string;
  role: string;
  organization?: string;
  location: string;
  /** Featured quote (without surrounding quotation marks). */
  quote: string;
  /** Two-sentence card intro; doubles as the page's meta description. */
  intro?: string;
  /** "Read Leyla's story" — the card's link label. */
  story_link_label?: string;
  sections?: FriendSection[];
  videos_heading?: string;
  contact_heading?: string;
  /** Label of the link back to /about#friends. */
  back_label?: string;
}

/**
 * A Friend of SCKIN (content/friends/*.md, added 2026-09-04) — someone in the
 * sickle cell community who uses SCKIN's tools in their own work: a card on
 * /about#friends and a story page at /friends/<slug> (slug = filename).
 */
export interface FriendFrontmatter extends FrontmatterBase, FriendStory {
  name: string;
  /** Exact <title> / og:title, e.g. "Leyla Hamidou, ONG DES — Friends of SCKIN". */
  seo_title?: string;
  /** Path under public/images/friends/ — square, ≥480px. Initials placeholder
   * of the same size until the file exists (see publicFileExists). */
  photo?: string;
  photo_alt?: string;
  /** ISO date (YYYY-MM-DD) the friend was added; newest first on /about. */
  publishedAt: string;
  videos?: FriendVideo[];
  contacts?: FriendContact[];
  /** French version, stored for a future locale — not rendered while the
   * site is English-only. */
  fr?: Partial<FriendStory> & { contacts_line?: string };
}

/**
 * Legal policies (Privacy Policy, User Agreement) live in `content/legal/` so
 * a CMS collection can later be pointed at just that folder. Fields are
 * camelCase (unlike the snake_case page frontmatter) because they are the
 * contract for that planned Decap collection — keep them stable.
 */
export interface LegalFrontmatter extends FrontmatterBase {
  subtitle: string;
  /** ISO date (`YYYY-MM-DD`), rendered as "December 2, 2025". */
  lastUpdated: string;
}

/** /resources hub (content/resources.md): intro + one card per product. */
export interface ResourcesFrontmatter extends FrontmatterBase {
  intro: string;
  /** Rendered in this order. A card without `href` is not clickable and
   * carries the `tag` pill (e.g. "Coming soon"). */
  products: Array<{
    name: string;
    description: string;
    href?: string;
    tag?: string;
  }>;
}

/** /resources/books landing copy (content/books.md — sits beside the
 * content/books/ entries). */
export interface BooksLandingFrontmatter extends FrontmatterBase {
  intro: string;
  /** Shown above the list: the FTC affiliate disclosure, then the note on
   * self-published personal accounts. One plain string per paragraph. */
  disclosures: string[];
  /** Line shown when no reviewed entries exist yet. */
  empty: string;
  /** SCKIN's Bookshop.org list — an affiliate link, rendered after the
   * disclosures. */
  store: { link: string; note: string; url: string };
  /** "Suggest a book" link and inline form (BookSuggestionForm). */
  suggest: BookSuggestionCopy;
}

/** /resources/articles landing copy (content/articles.md — the records
 * themselves are content/articles.json). */
export interface ArticlesLandingFrontmatter extends FrontmatterBase {
  intro: string;
  /** Shown in the note box under the header, one string per paragraph. */
  notes: string[];
  /** Line shown when content/articles.json holds no records. */
  empty: string;
}

/** Copy for the "Suggest a book" form — one key per visible string. */
export interface BookSuggestionCopy {
  link: string;
  intro: string;
  title_label: string;
  author_label: string;
  year_label: string;
  isbn_label: string;
  isbn_hint: string;
  /** Shown by the browser when the ISBN fails its checksum. */
  isbn_error: string;
  email_label: string;
  email_hint: string;
  /** Checkbox label; the box appears only once an email is typed. */
  newsletter_label: string;
  submit: string;
  sending: string;
  success: string;
  /** Replaces `success` when the suggestion came with an email. */
  success_with_email: string;
  /** Inline error; the fallback email address is appended. */
  error: string;
}

/**
 * One book (content/books/*.md, frontmatter only). camelCase like the legal
 * files: it is the contract for the Decap `books` collection
 * (public/admin/config.yml) — keep it stable. YAML may hand back an unquoted
 * ISBN as a number or a one-item list as a string; getAllBooks normalizes.
 */
export interface BookFrontmatter extends FrontmatterBase {
  subtitle?: string;
  author?: string;
  publisher?: string;
  selfPublished?: boolean;
  year?: number | string;
  edition?: string;
  isbn?: string | number;
  language?: string[] | string;
  audience?: string[] | string;
  theme?: string[] | string;
  amazonUrl?: string;
  bookshopUrl?: string;
  freeUrl?: string;
  blurb?: string;
  zachPick?: boolean;
  order?: number | string;
}

/* -------------------------------------------------------------------------- */
/* Loader                                                                     */
/* -------------------------------------------------------------------------- */

function render(body: string): string {
  return marked.parse(body, { async: false }) as string;
}

/**
 * Render a single frontmatter string as *inline* Markdown — links and emphasis,
 * no wrapping <p>. Used for the SickleCellPedia access channels, whose copy
 * carries its links mid-sentence ("Start a chat at wa.me/...").
 *
 * Links to other sites open in a new tab so a visitor mid-question does not
 * lose the page. Scoped to these short strings on purpose: page bodies keep the
 * default same-tab behaviour.
 */
export function renderAccessBody(md: string): string {
  const html = marked.parseInline(md, { async: false }) as string;
  return html.replace(
    /<a href="(https?:\/\/[^"]+)"/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer"'
  );
}

/**
 * Render a frontmatter Markdown *block* (paragraphs allowed, unlike
 * renderAccessBody's inline mode) with external links opening in a new tab.
 * Used for About/Responsible AI section bodies, board bios, and collaborator
 * descriptions — e.g. the 501(c)(3) → IRS-letter link.
 */
export function renderSectionBody(md: string): string {
  const html = marked.parse(md, { async: false }) as string;
  return html.replace(
    /<a href="(https?:\/\/[^"]+)"/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer"'
  );
}

/**
 * Does a file exist under public/? Team photos and org logos are referenced by
 * their documented paths before the files land — pages check here at render
 * time (build time for static pages) and fall back to a neutral placeholder,
 * so a missing image never breaks the build. Drop the file in and rebuild:
 * the real image appears with no code change.
 */
export function publicFileExists(publicPath: string): boolean {
  return fs.existsSync(
    path.join(process.cwd(), "public", publicPath.replace(/^\//, ""))
  );
}

/**
 * Resolve the on-disk Markdown file for a page slug in a given locale.
 *
 * Today every page ships English-only at `content/<slug>.md`, so the `locale`
 * argument is accepted but does not yet change the path. This is deliberate:
 * callers and pages can thread a locale through now, and when the first
 * non-English content lands, this is the single place that grows a
 * `content/<slug>.<locale>.md` lookup with fallback to the English file —
 * nothing else has to change. (Fallback intentionally not built yet.)
 */
function resolveContentPath(slug: string, _locale?: string): string {
  return path.join(CONTENT_DIR, `${slug}.md`);
}

/**
 * Load a single top-level page, e.g. getDoc("home") reads content/home.md.
 * The caller supplies the expected frontmatter type. An optional `locale` is
 * accepted for forward-compatibility (see resolveContentPath).
 */
export function getDoc<T extends FrontmatterBase>(
  slug: string,
  locale?: string
): Doc<T> {
  const filePath = resolveContentPath(slug, locale);
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  return {
    slug,
    frontmatter: data as T,
    body: content,
    html: render(content),
  };
}

/* Convenience typed accessors for each page. */
export const getHome = () => getDoc<HomeFrontmatter>("home");
export const getImpact = () => getDoc<ImpactFrontmatter>("impact");
export const getMission = () => getDoc<MissionFrontmatter>("mission");
export const getAbout = () => getDoc<AboutFrontmatter>("about");
export const getSicklecellpedia = () =>
  getDoc<SicklecellpediaFrontmatter>("sicklecellpedia");
export const getSicklecellpediaPro = () =>
  getDoc<SicklecellpediaProFrontmatter>("sicklecellpedia-pro");
export const getContact = () => getDoc<ContactFrontmatter>("contact");
export const getAscat = () => getDoc<AscatFrontmatter>("ascat");
export const getScdaa = () => getDoc<ScdaaFrontmatter>("scdaa");
export const getEvaluations = () =>
  getDoc<EvaluationsFrontmatter>("evaluations");
export const getResponsibleAi = () =>
  getDoc<ResponsibleAiFrontmatter>("responsible-ai");
export const getPublications = () =>
  getDoc<PublicationsFrontmatter>("publications");
export const getNewsLanding = () => getDoc<NewsLandingFrontmatter>("news");
export const getBlogLanding = () => getDoc<BlogLandingFrontmatter>("blog");
export const getEventsLanding = (locale?: string) =>
  getDoc<EventsLandingFrontmatter>("events", locale);
export const getResources = () => getDoc<ResourcesFrontmatter>("resources");
export const getBooksLanding = () => getDoc<BooksLandingFrontmatter>("books");
export const getArticlesLanding = () =>
  getDoc<ArticlesLandingFrontmatter>("articles");
export const getPrivacy = () => getDoc<LegalFrontmatter>("legal/privacy");
export const getTerms = () => getDoc<LegalFrontmatter>("legal/terms");

/* -------------------------------------------------------------------------- */
/* Post collections (Blog, Events, Friends)                                   */
/* -------------------------------------------------------------------------- */

/**
 * All posts in a content subdirectory, newest first by the date `dateOf`
 * picks from the frontmatter (`date` for the blog, `eventStart` for events).
 * Ignores non-Markdown files (e.g. .gitkeep); an absent directory is an empty
 * collection, not an error. `locale` is accepted for forward-compatibility
 * exactly as in resolveContentPath: per-locale post files land there first.
 */
function getCollection<T extends FrontmatterBase>(
  dirName: string,
  dateOf: (frontmatter: T) => string | undefined,
  _locale?: string
): Doc<T>[] {
  const dir = path.join(CONTENT_DIR, dirName);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const { data, content } = matter(raw);
      return {
        slug,
        frontmatter: data as T,
        body: content,
        html: render(content),
      };
    })
    .sort((a, b) =>
      (dateOf(b.frontmatter) ?? "").localeCompare(dateOf(a.frontmatter) ?? "")
    );
}

/** All SCKIN blog posts, newest first. */
export function getAllBlogPosts(): Doc<BlogPostFrontmatter>[] {
  return getCollection<BlogPostFrontmatter>("blog", (fm) => fm.date);
}

/** All community events, latest start first (pages re-split into upcoming /
 * past — see src/lib/events.ts). */
export function getAllEvents(locale?: string): Doc<EventFrontmatter>[] {
  return getCollection<EventFrontmatter>(
    "events",
    (fm) => fm.eventStart,
    locale
  );
}

/** One event by slug (= filename), or null. Looked up through the collection
 * so a crafted slug can never read outside content/events/. */
export function getEvent(
  slug: string,
  locale?: string
): Doc<EventFrontmatter> | null {
  return getAllEvents(locale).find((event) => event.slug === slug) ?? null;
}

/** All Friends of SCKIN, newest first. */
export function getAllFriends(locale?: string): Doc<FriendFrontmatter>[] {
  return getCollection<FriendFrontmatter>(
    "friends",
    (fm) => fm.publishedAt,
    locale
  );
}

/** One friend by slug (= filename), or null — via the collection, so a
 * crafted slug can never read outside content/friends/. */
export function getFriend(
  slug: string,
  locale?: string
): Doc<FriendFrontmatter> | null {
  return getAllFriends(locale).find((friend) => friend.slug === slug) ?? null;
}

/* -------------------------------------------------------------------------- */
/* Books (Resources)                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Every book in content/books/, normalized for rendering and sorted by
 * `order`. Covers prefer a self-hosted file at public/images/books/{isbn}.jpg
 * — {slug}.jpg for an entry without an ISBN — checked at build time like
 * team photos, and fall back to Open Library.
 * An absent content/books/ directory is an empty list.
 */
export function getAllBooks(): Book[] {
  const text = (value: unknown) =>
    value === undefined || value === null || String(value).trim() === ""
      ? undefined
      : String(value).trim();
  const list = (value: unknown) =>
    (Array.isArray(value) ? value : value ? [value] : [])
      .map((v) => facetSlug(String(v)))
      .filter(Boolean);
  const num = (value: unknown) => {
    const n = Number(text(value));
    return Number.isFinite(n) ? n : undefined;
  };

  const coverFor = (isbn: string | undefined, slug: string) => {
    const local = `/images/books/${isbn ?? slug}.jpg`;
    if (publicFileExists(local)) return local;
    return isbn ? coverUrl(isbn) : undefined;
  };

  const books = getCollection<BookFrontmatter>("books", () => undefined).map(
    ({ slug, frontmatter: fm }): Book => {
      const isbn = text(fm.isbn)?.replace(/[^0-9Xx]/g, "") || undefined;
      return {
        slug,
        title: String(fm.title),
        subtitle: text(fm.subtitle),
        author: text(fm.author),
        publisher: text(fm.publisher),
        selfPublished: fm.selfPublished === true,
        year: num(fm.year),
        isbn,
        audience: list(fm.audience),
        theme: list(fm.theme),
        amazonUrl: text(fm.amazonUrl),
        bookshopUrl: text(fm.bookshopUrl),
        freeUrl: text(fm.freeUrl),
        blurb: text(fm.blurb),
        zachPick: fm.zachPick === true,
        order: num(fm.order),
        cover: coverFor(isbn, slug),
      };
    }
  );
  return sortBooks(books, "order");
}

/* -------------------------------------------------------------------------- */
/* Articles (Resources)                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Every record in content/articles.json, oldest first, with the internal
 * `editorNote` removed here — on the server — so it never reaches the page
 * or the client component's props, and each card's `anchor` added (see
 * articleAnchors). An absent file is an empty list.
 */
export function getAllArticles(): Article[] {
  const file = path.join(CONTENT_DIR, "articles.json");
  if (!fs.existsSync(file)) return [];
  const records = JSON.parse(fs.readFileSync(file, "utf8")) as ArticleRecord[];
  const oldestFirst = [...records].sort((a, b) => a.year - b.year);
  const anchors = articleAnchors(oldestFirst);
  return oldestFirst.map(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- dropped on purpose
    ({ editorNote, ...record }): Article => ({
      ...record,
      anchor: anchors.get(record.id)!,
    })
  );
}

/* -------------------------------------------------------------------------- */
/* Impact usage data (JSON, not Markdown)                                     */
/* -------------------------------------------------------------------------- */

/**
 * One reporting period's usage figures — content/impact-data/<period>.json.
 * Field meanings, and which number to use for what, are documented in
 * content/impact-data/README.md; that file is the source of truth, not this
 * type. Only the fields /impact actually reads are typed here.
 */
export interface ImpactPeriodData {
  period: string;
  label: string;
  status: "not_tracked" | "analytics_only" | "final" | "partial";
  data_through?: string;
  generated_on: string;
  assistant: {
    /** Set only for periods with no assistant data at all (2024). */
    note?: string;
    analytics?: {
      sessions: number;
      unique_users_monthly_sum: number;
      interactions: number;
      /** Per-agent monthly breakdown, e.g. per_project.web_agent.by_month —
       * used for the 2025 ASCAT London spike (October). */
      per_project?: Record<
        string,
        {
          by_month: Record<
            string,
            { sessions: number; unique_users: number; interactions: number }
          >;
        }
      >;
      /** Months removed from the totals above (e.g. 2025-08, internal
       * testing) but kept here for transparency — see exclusion_note. */
      excluded_months?: Record<
        string,
        { sessions: number; unique_users: number; interactions: number }
      >;
      exclusion_note?: string;
    };
    /** Null when Voiceflow's 6-month transcript retention has already
     * expired for this period (2024, 2025) — use `analytics` instead, with
     * its caveats; there is no channel/country/language split to fall back
     * to. */
    transcripts: {
      /** Prose describing the transcript-retained window, e.g. "2026-03-16
       * to 2026-06-30 only (earlier transcripts expired)." Parsed for its
       * two ISO dates by transcriptWindow() in src/lib/impact.ts. */
      window: string;
      engaged_conversations: number;
      unique_users_engaged: number;
      user_messages: number;
      by_channel: Record<
        string,
        { sessions: number; engaged: number; unique_users: number }
      >;
      by_month: Record<string, { sessions: number; engaged: number }>;
      countries_reached: number;
      countries_engaged_conversations: Record<string, number>;
      country_unknown_engaged: number;
      languages_first_message: Record<string, number>;
    } | null;
    caveats?: string[];
    event_context?: Record<string, string>;
  };
  methodology: Record<string, string>;
}

const IMPACT_DATA_DIR = path.join(CONTENT_DIR, "impact-data");

/** The period files published so far, oldest first. Add a filename here
 * once a new period lands (content/impact-data/README.md § Refreshing). */
const IMPACT_PERIODS = ["2024", "2025", "2026-H1", "2026-Q3"] as const;

/**
 * All impact-data period files. Read at build time so every figure on
 * /impact traces back to a committed JSON file rather than a literal in a
 * component — see content/impact-data/README.md.
 */
export function getImpactData(): ImpactPeriodData[] {
  return IMPACT_PERIODS.map(
    (period) =>
      JSON.parse(
        fs.readFileSync(path.join(IMPACT_DATA_DIR, `${period}.json`), "utf8")
      ) as ImpactPeriodData
  );
}
