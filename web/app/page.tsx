import Link from "next/link";
import { BannerSlot } from "@/components/Banners";
import { FundraisingBox } from "@/components/FundraisingBox";
import { PreviewNest } from "@/components/PreviewNest";
import { SectionDivider } from "@/components/SectionDivider";
import { compareByDate, getAllArticles, type Metadata } from "@/src/article";
import { getAllAuthors } from "@/src/data/authors";
import { getTopArticles, type TopArticles } from "@/src/data/plausible";
import { customGoalTrackingClass } from "@/src/data/plausible-client";
import { RouteTo } from "@/src/routing";
import { shuffleInPlace, tilde } from "@/src/utils";

// Revalidate this page every 5 minutes
export const revalidate = 300;

/** Home page */
const Page = async () => {
  const topArticles = await getTopArticles();
  const articles = getAllArticles("content/articles").sort(compareByDate);
  const authors = await getAllAuthors();
  const filterCategory = (category: Metadata["category"]) =>
    articles
      // Skip latest article, it will be displayed on the top of the page anyway
      .slice(1)
      // Filter for requested category
      .filter((a) => a.category === category)
      // Return first ten
      .slice(0, 10);
  const mostRecentArticles = articles.slice(0, 10);
  const archive = shuffleInPlace(articles.filter((a) => a.featured)).slice(
    0,
    10,
  );
  const opinions = filterCategory("názory a komentáře");
  const podcast = filterCategory("podcast");
  const serials = filterCategory("seriály");

  return (
    <div>
      {/* Most recent */}
      <PreviewNest
        articles={mostRecentArticles}
        aboveFold={true}
        authors={authors}
        bannerIndex={0}
      />

      <SectionDivider>podpořte nás</SectionDivider>
      <FundraisingBox />

      <SectionDivider>názory &amp; komentáře</SectionDivider>
      <PreviewNest articles={opinions} authors={authors} bannerIndex={1} />

      <SectionDivider>
        <a href={RouteTo.podcasts}>podcasty</a>
      </SectionDivider>
      <PreviewNest articles={podcast} authors={authors} bannerIndex={2} />

      <SectionDivider>nejčtenější články</SectionDivider>
      <TopArticleBox topArticles={topArticles} />

      <SectionDivider>seriály</SectionDivider>
      <PreviewNest articles={serials} authors={authors} bannerIndex={4} />

      <SectionDivider>
        vybíráme z <a href={RouteTo.archive}>archivu</a>
      </SectionDivider>
      <PreviewNest articles={archive} authors={authors} bannerIndex={5} />
    </div>
  );
};

//
// Top Articles
//

export type TopArticleBoxProps = {
  topArticles: TopArticles;
};

const TopArticleBox = ({ topArticles }: TopArticleBoxProps) => (
  <div className="grid lg:grid-cols-3 gap-7">
    <ol className="col-span-2 grid md:grid-cols-2 gap-7">
      {topArticles
        .filter((e) => !!e.title)
        .slice(0, 10)
        .map((entry, index) => (
          <li
            key={entry.title}
            className={`flex gap-4 ${index >= 5 ? "max-md:hidden" : ""}`}
          >
            <span className="block text-2xl text-[#666] text-right w-[3ex] flex-none">
              {index + 1}
            </span>
            <div className="typo-link">
              <Link
                className={customGoalTrackingClass("Internal Link")}
                href={entry.path}
              >
                {tilde(entry.title!)}
              </Link>
            </div>
          </li>
        ))}
    </ol>
    <div className="max-lg:hidden">
      <BannerSlot index={3} />
    </div>
  </div>
);

export default Page;
