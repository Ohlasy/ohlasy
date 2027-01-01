import assert from "node:assert/strict";
import { test } from "node:test";

const baseUrl = "https://ohlasy.info";

const feedPaths = [
  "/feed.xml",
  "/podcasty/ohlasy/feed",
  "/podcasty/hrebenovka/feed",
];

for (const path of feedPaths) {
  test(`Bunny serves ${path} as RSS`, async () => {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "application/rss+xml");
  });
}

const redirects = [
  ["/podcast.xml", "/podcasty/ohlasy/feed", 301],
  ["/podcast/feed.xml", "/podcasty/ohlasy/feed", 301],
  ["/podcasty/ohlasy/feed/", "/podcasty/ohlasy/feed", 301],
  ["/podcast/hrebenovka.xml", "/podcasty/hrebenovka/feed", 301],
  ["/podcasty/hrebenovka/feed/", "/podcasty/hrebenovka/feed", 301],
  ["/podcast.html", "/podcasty", 301],
  ["/podcast", "/podcasty", 301],
  ["/darujte", "https://www.darujme.cz/darovat/1213575", 302],
  ["/darujme", "https://www.darujme.cz/darovat/1213575", 302],
  ["/volby", "/volby/2026", 302],
  ["/clanky/2024", "/clanky?rok=2024", 302],
  ["/newsletter", "https://newsletter.ohlasy.info", 302],
] as const;

for (const [source, destination, status] of redirects) {
  test(`Redirect ${source} to ${destination} with ${status}`, async () => {
    const url = new URL(source, baseUrl);
    const response = await fetch(url, { redirect: "manual" });
    const location = response.headers.get("location");
    assert.equal(response.status, status);
    assert.equal(
      location ? new URL(location, url).href : null,
      new URL(destination, baseUrl).href,
    );
  });
}

// This is mostly documenting how trailing slashes work under current setup
test("Trailing slashes", async () => {
  const fetchStatus = (path: string) =>
    fetch(new URL(path, baseUrl), { redirect: "manual" }).then(
      ({ status }) => status,
    );

  assert.equal(await fetchStatus("/about"), 200);
  assert.equal(await fetchStatus("/about/"), 200);
  assert.equal(await fetchStatus("/about/index.html"), 200);
});

test("Redirect www.ohlasy.info to apex domain", async () => {
  const response = await fetch("https://www.ohlasy.info/", {
    redirect: "manual",
  });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "https://ohlasy.info/");
});

test("Preserve the path and query when redirecting www", async () => {
  const response = await fetch("https://www.ohlasy.info/clanky/?rok=2026", {
    redirect: "manual",
  });
  assert.equal(response.status, 301);
  assert.equal(
    response.headers.get("location"),
    "https://ohlasy.info/clanky/?rok=2026",
  );
});

test("Redirect www to the apex before applying path redirects", async () => {
  const response = await fetch("https://www.ohlasy.info/volby", {
    redirect: "manual",
  });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "https://ohlasy.info/volby");
});
