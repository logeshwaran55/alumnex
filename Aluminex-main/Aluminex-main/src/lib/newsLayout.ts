import type { NewsItem } from "@/lib/adminDataStore";

/**
 * Decides which stories appear where on the News section, honouring what the admin chose:
 *  - status "draft" stories are hidden everywhere on the public site,
 *  - sortOrder (set from the Admin Portal) orders every list,
 *  - placement "main" | "editor" | "trending" pins a story to that block, "none" keeps it out of all three,
 *  - a block with no pinned stories falls back to the original automatic selection, so existing content and
 *    layouts look exactly as before until an admin pins something.
 */

export const isPublished = (n: NewsItem) => (n.status ?? "published") !== "draft";

export function sortNews(list: NewsItem[]): NewsItem[] {
  return list
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const ao = typeof a.item.sortOrder === "number" ? a.item.sortOrder : Number.MAX_SAFE_INTEGER;
      const bo = typeof b.item.sortOrder === "number" ? b.item.sortOrder : Number.MAX_SAFE_INTEGER;
      return ao - bo || a.index - b.index;
    })
    .map(({ item }) => item);
}

export function selectNewsLayout(all: NewsItem[]) {
  const live = sortNews((all || []).filter(isPublished));
  const pool = live.filter((n) => n.placement !== "none");

  const pinned = (p: "main" | "editor" | "trending") => pool.filter((n) => n.placement === p);
  const autoPool = pool.filter((n) => !n.placement || n.placement === "auto");

  const mainPinned = pinned("main");
  const editorPinned = pinned("editor");
  const trendingPinned = pinned("trending");

  // original automatic behaviour, computed over the stories that are not pinned elsewhere
  const autoMain = autoPool.length > 0 ? autoPool.filter((_, i) => i % 2 === 0 || i === 0) : [];
  const autoEditor = autoPool.length > 2 ? autoPool.slice(1, 3) : autoPool.slice(0, 2);

  const main = mainPinned.length > 0 ? mainPinned : (autoMain.length > 0 ? autoMain : pool.slice(0, 2));
  const editor = (editorPinned.length > 0 ? editorPinned : (autoEditor.length > 0 ? autoEditor : pool.slice(0, 2))).slice(0, 2);

  // Trending stories: start with any explicitly pinned trending stories (e.g. at #1),
  // then always backfill with all remaining published stories from pool and live so that
  // the column is never left with only one card and an empty void.
  const trendingList: NewsItem[] = [...trendingPinned];
  const seenTrendingIds = new Set(trendingList.map((n) => n.id));

  for (const item of [...pool, ...live]) {
    if (!seenTrendingIds.has(item.id)) {
      seenTrendingIds.add(item.id);
      trendingList.push(item);
    }
  }

  return {
    main: main.length > 0 ? main : live.slice(0, 2),
    editor,
    trending: trendingList.length > 0 ? trendingList : live,
  };
}

/** Stories for the Top Stories ticker: published, not switched off, in admin order. */
export function selectTickerItems(all: NewsItem[]): NewsItem[] {
  return sortNews((all || []).filter(isPublished)).filter((n) => n.showInTicker !== false);
}
