import { join } from "node:path";
import { type Article, compareByDate, getAllArticles } from "@/src/article";
import { type RSSFeed, type RSSFeedItem, renderFeed } from "@/src/feeds";
import { absolute, RouteTo, siteUrl } from "@/src/routing";

export const dynamic = "force-static";

/** Serve the latest 10 article excerpts as an RSS feed. */
export function GET(): Response {
  const dataRoot = join(process.cwd(), "content/articles");
  const feed: RSSFeed = {
    title: "Ohlasy",
    link: siteUrl,
    selfLink: absolute(RouteTo.articleFeed),
    description: "Noviny pro Boskovice a okolí",
    language: "cs",
    copyright: "Ohlasy, z.s.",
    managingEditor: "tomas.trumpes@ohlasy.info (Tomáš Trumpeš)",
    webMaster: "tomas.znamenacek@ohlasy.info (Tomáš Znamenáček)",
    items: getAllArticles(dataRoot)
      .sort(compareByDate)
      .slice(0, 10)
      .map(feedItemFromArticle),
  };

  return new Response(renderFeed(feed), {
    headers: {
      "Content-Type": "application/rss+xml",
      "Cache-Control": "max-age=0, s-maxage=60, stale-while-revalidate=86400",
    },
  });
}

function feedItemFromArticle(article: Article): RSSFeedItem {
  const permalink = absolute(RouteTo.article(article));
  const description = article.perex
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return {
    title: article.title,
    description,
    pubDate: new Date(article.date),
    author: article.author,
    link: permalink,
    guid: {
      value: permalink,
      isPermaLink: true,
    },
  };
}
