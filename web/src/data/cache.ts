import { type Article, getAllArticles } from "@/src/article";
import { articleRoot } from "@/src/server-utils";
import { type Author, getAllAuthors } from "./authors";

type Cache = {
  articles: Article[];
  authors: Author[];
};

let cache: Cache | undefined;

export async function getCachedData(): Promise<Cache> {
  if (cache === undefined) {
    cache = {
      articles: getAllArticles(articleRoot),
      authors: await getAllAuthors(),
    };
  }
  return cache;
}
