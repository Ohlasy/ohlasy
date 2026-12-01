import type { Banner } from "@ohlasy/core/banners";
import { type Article, getAllArticles } from "@/src/article";
import { articleRoot } from "@/src/server-utils";
import { backend } from "@/src/utils";
import { type Author, getAllAuthors } from "./authors";

type Cache = {
  banners: Banner[];
  articles: Article[];
  authors: Author[];
};

let cache: Cache | undefined;

export async function getCachedData(): Promise<Cache> {
  if (cache === undefined) {
    cache = {
      banners: await backend.banners.$get().then((r) => r.json()),
      articles: getAllArticles(articleRoot),
      authors: await getAllAuthors(),
    };
  }
  return cache;
}
