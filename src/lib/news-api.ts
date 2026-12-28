import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";

/**
 * Sickle Cell News, read from the content pipeline's public website API
 * (contract: docs/api.yaml in the sckin-content-pipeline repo). Server-side
 * only, read-only, no credentials. It serves only stories that are live.
 *
 * WEBSITE_API_URL is the API's base address. Unset means News is off: /news
 * shows its "in development" state and story addresses are 404s.
 */

/**
 * The development API, which holds test stories. The production deployment
 * refuses it even if WEBSITE_API_URL is set there by mistake, so nothing from
 * the test pipeline can show on sckin.org.
 */
const DEV_API_HOST = "dsjg9kfuc1.execute-api.us-east-1.amazonaws.com";

const PAGE_SIZE = 20;
const TIMEOUT_MS = 10_000;
/** A cached reply is refreshed in the background once it is this old... */
const REFRESH_SECONDS = 60;
/** ...and past this age it is no longer shown without asking the API first. */
const MAX_AGE_MS = 120_000;
/** After a failed ask, show the last good copy this long before asking again. */
const RETRY_AFTER_MS = 30_000;
/** While the API is failing, the last good copy is shown up to this age. */
const MAX_FAILED_AGE_MS = 6 * 60 * 60 * 1000;

export const STORY_TYPES = [
  "research_result",
  "regulatory",
  "clinical_guidance",
  "policy_report",
  "milestone",
  "opinion",
  "community",
] as const;

export type StoryType = (typeof STORY_TYPES)[number];

/** The parts of the contract's ItemSummary that the site shows. */
export interface StorySummary {
  id: string;
  title: string;
  teaser: string | null;
  publisher: string | null;
  sourceUrl: string;
  /** When the publisher published it (ISO 8601). */
  publishedAt: string | null;
  tags: string[];
  promotional: boolean;
  opinion: boolean;
  storyType: StoryType | null;
  teaserEdited: boolean;
  creditLine: string | null;
  creditNotice: string | null;
}

export interface Story extends StorySummary {
  summary: string | null;
  summaryEdited: boolean;
  /** A free copy of the original, when the pipeline knows of one. */
  freeUrl: string | null;
  alsoCoveredBy: StorySummary[];
}

export interface StoryList {
  stories: StorySummary[];
  page: number;
  totalPages: number;
}

export type NewsResult<T> =
  | { status: "ok"; data: T }
  | { status: "not_found" }
  /** The API answered 410: published once, now archived. */
  | { status: "archived" }
  /** The API failed and there is no good copy recent enough to show. */
  | { status: "unavailable" }
  /** WEBSITE_API_URL is not set. */
  | { status: "off" };

/** An answer worth caching. A failure is thrown instead, so it never is. */
type Answer<T> = Exclude<
  NewsResult<T>,
  { status: "unavailable" } | { status: "off" }
>;

/* -------------------------------------------------------------------------- */
/* Contract checks: a reply that does not fit is a failure, never a page. In  */
/* a list, an item that does not fit is left out and the rest still show.     */
/* Fields the contract may gain later are ignored.                            */
/* -------------------------------------------------------------------------- */

class ContractError extends Error {}

function check(ok: boolean, what: string): asserts ok {
  if (!ok) throw new ContractError(`reply does not fit the contract: ${what}`);
}

function record(value: unknown, what: string): Record<string, unknown> {
  check(
    typeof value === "object" && value !== null && !Array.isArray(value),
    what
  );
  return value as Record<string, unknown>;
}

function text(value: unknown, what: string): string {
  check(typeof value === "string" && value.trim() !== "", what);
  return value;
}

function textOrNull(value: unknown, what: string): string | null {
  check(value === null || typeof value === "string", what);
  return value === null || value.trim() === "" ? null : value;
}

function flag(value: unknown, what: string): boolean {
  check(typeof value === "boolean", what);
  return value;
}

function count(value: unknown, what: string): number {
  check(Number.isSafeInteger(value) && (value as number) >= 0, what);
  return value as number;
}

function list(value: unknown, what: string): unknown[] {
  check(Array.isArray(value), what);
  return value;
}

function isWebUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^https?:\/\//i.test(value) &&
    URL.canParse(value)
  );
}

function dateOrNull(value: unknown, what: string): string | null {
  const date = textOrNull(value, what);
  check(date === null || !Number.isNaN(Date.parse(date)), what);
  return date;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** An unknown type only costs the story its type label, not the whole page. */
function storyType(value: unknown): StoryType | null {
  const type = textOrNull(value, "story_type");
  if (type === null) return null;
  if ((STORY_TYPES as readonly string[]).includes(type)) {
    return type as StoryType;
  }
  console.warn(`news: unknown story_type "${type}" shown without a label`);
  return null;
}

function parseSummary(value: unknown): StorySummary {
  const raw = record(value, "item");
  const id = text(raw.id, "id").toLowerCase();
  check(UUID.test(id), "id");
  check(isWebUrl(raw.source_url), "source_url");
  check(dateOrNull(raw.live_at, "live_at") !== null, "live_at");
  return {
    id,
    title: text(raw.title, "title"),
    teaser: textOrNull(raw.teaser, "teaser"),
    publisher: textOrNull(raw.publisher, "publisher"),
    sourceUrl: raw.source_url,
    publishedAt: dateOrNull(raw.published_at, "published_at"),
    tags: list(raw.tags, "tags").map((tag) => text(tag, "tag")),
    promotional: flag(raw.promotional, "promotional"),
    opinion: flag(raw.opinion, "opinion"),
    storyType: storyType(raw.story_type),
    teaserEdited: flag(raw.teaser_edited, "teaser_edited"),
    creditLine: textOrNull(raw.credit_line, "credit_line"),
    creditNotice: textOrNull(raw.credit_notice, "credit_notice"),
  };
}

function isNews(value: unknown): boolean {
  return text(record(value, "item").product, "product") === "news";
}

function parseStory(value: unknown): Story {
  const raw = record(value, "item");
  const { free_url: freeUrl } = record(raw.fields, "fields");
  return {
    ...parseSummary(raw),
    summary: textOrNull(raw.summary, "summary"),
    summaryEdited: flag(raw.summary_edited, "summary_edited"),
    freeUrl: isWebUrl(freeUrl) ? freeUrl : null,
    // Only news stories have a page here to link to.
    alsoCoveredBy: list(raw.also_covered_by, "also_covered_by")
      .filter(isNews)
      .map(parseSummary),
  };
}

/** One list item, or null (logged) when it does not fit the contract. */
function parseListItem(value: unknown): StorySummary | null {
  try {
    check(isNews(value), "product");
    return parseSummary(value);
  } catch (error) {
    if (!(error instanceof ContractError)) throw error;
    const id = (value as { id?: unknown } | null)?.id;
    console.error(
      `news: left out item ${JSON.stringify(id) ?? "without an id"}: ${error.message}`
    );
    return null;
  }
}

function parseList(value: unknown, page: number): StoryList {
  const raw = record(value, "list");
  check(raw.page === page, "page");
  check(raw.page_size === PAGE_SIZE, "page_size");
  count(raw.total, "total");
  const items = list(raw.items, "items");
  const stories = items.map(parseListItem).filter((story) => story !== null);
  // Nothing usable in a list that has items is a failure, not "no stories".
  check(items.length === 0 || stories.length > 0, "every item");
  return {
    stories,
    page,
    totalPages: count(raw.total_pages, "total_pages"),
  };
}

/* -------------------------------------------------------------------------- */
/* Reading and caching                                                        */
/* -------------------------------------------------------------------------- */

function apiBase(): string | null {
  const base = process.env.WEBSITE_API_URL?.trim().replace(/\/+$/, "");
  if (!base) return null;
  if (
    process.env.VERCEL_ENV === "production" &&
    URL.canParse(base) &&
    new URL(base).hostname === DEV_API_HOST
  ) {
    console.error("news: off, because production must not use the dev API");
    return null;
  }
  return base;
}

/** Ask the API once. Throws on anything that is not a definite answer. */
async function ask(url: string): Promise<Answer<unknown>> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 404) return { status: "not_found" };
  if (response.status === 410) return { status: "archived" };
  if (!response.ok) throw new Error(`the API answered ${response.status}`);
  return { status: "ok", data: await response.json() };
}

/** Per address: until when a failed API is left alone. */
const retryAt = new Map<string, number>();

/**
 * Read through Next's data cache. What is cached is the checked answer, not
 * the HTTP response: `fetch` caching keeps an old 200 when a 404 follows it,
 * which would leave an unpublished story up. A failure throws, and Next then
 * keeps the previous answer: the "last good page", shown for up to
 * MAX_FAILED_AGE_MS while the API is failing.
 *
 * Next hands out an expired entry once more while it refreshes, however old
 * it is. On a quiet page that could be hours, so past MAX_AGE_MS the API is
 * asked before anything is shown.
 */
async function read<T>(
  url: string,
  parse: (answer: Answer<unknown>) => Answer<T>
): Promise<NewsResult<T>> {
  const load = async () => ({ at: Date.now(), answer: parse(await ask(url)) });
  const failed = (error: unknown) =>
    console.error(
      `news: ${url}: ${error instanceof Error ? error.message : error}`
    );

  let cached: Awaited<ReturnType<typeof load>>;
  try {
    // The address is the key, so one API's stories never answer for another's.
    cached = await unstable_cache(load, ["news-api", url], {
      revalidate: REFRESH_SECONDS,
    })();
  } catch (error) {
    failed(error);
    return { status: "unavailable" };
  }

  const now = Date.now();
  const age = now - cached.at;
  if (age <= MAX_AGE_MS) return cached.answer;
  const lastGood: NewsResult<T> =
    age <= MAX_FAILED_AGE_MS ? cached.answer : { status: "unavailable" };
  if (now < (retryAt.get(url) ?? 0)) return lastGood;
  try {
    const { answer } = await load();
    retryAt.delete(url);
    return answer;
  } catch (error) {
    failed(error);
    retryAt.set(url, Date.now() + RETRY_AFTER_MS);
    return lastGood;
  }
}

/** One page of live stories, most recently added first. */
export async function getStories(page: number): Promise<NewsResult<StoryList>> {
  const base = apiBase();
  if (!base) return { status: "off" };
  return read<StoryList>(
    `${base}/v1/items?product=news&page=${page}&page_size=${PAGE_SIZE}`,
    (answer) => {
      // The list always exists: a 404 or 410 here means a wrong address.
      if (answer.status !== "ok") {
        throw new Error(`the list answered "${answer.status}"`);
      }
      return { status: "ok", data: parseList(answer.data, page) };
    }
  );
}

/** One story. Asked once per request, for the page and its metadata. */
export const getStory = cache(
  async (rawId: string): Promise<NewsResult<Story>> => {
    const base = apiBase();
    if (!base) return { status: "off" };
    const id = rawId.toLowerCase();
    if (!UUID.test(id)) return { status: "not_found" };
    return read<Story>(`${base}/v1/items/${id}`, (answer) => {
      if (answer.status !== "ok") return answer;
      // The API also serves other products, which have no page here.
      if (!isNews(answer.data)) return { status: "not_found" };
      const story = parseStory(answer.data);
      check(story.id === id, "id");
      return { status: "ok", data: story };
    });
  }
);
