import { getAllArticles } from "@/src/article";
import { getArticlePath } from "@/src/routing";
import { articleRoot } from "@/src/server-utils";
import { backend } from "../utils";

export type TopArticles = { path: string; title?: string }[];

export async function getTopArticles(): Promise<TopArticles> {
  const report = await backend.analytics["monthly-top-pages"]
    .$get()
    .then((r) => r.json());
  const allArticles = getAllArticles(articleRoot);
  // TBD: This is very inefficient
  const getPageTitle = (path: string) =>
    allArticles.find((a) => getArticlePath(a) === path)?.title;
  return (
    report
      // We only want regular articles
      .filter((item) => item.page.match("^/clanky"))
      // Convert to expected format
      .map((item) => ({
        path: item.page,
        title: getPageTitle(item.page),
      }))
      // Only take 10
      .slice(0, 10)
  );
}

export type PlausibleCustomGoal = {
  name: "Internal Link";
  type: string;
};

export const plausibleEventClass = ({ type }: PlausibleCustomGoal) =>
  `plausible-event-name=Internal+Link plausible-event-type=${type}`;
