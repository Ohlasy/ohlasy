import assert from "node:assert/strict";
import { test } from "node:test";

const baseUrl = "https://static.ohlasy.info";

const redirects = [
  ["/podcast.xml", "/podcasty/ohlasy/feed/", 301],
  ["/podcast/feed.xml", "/podcasty/ohlasy/feed/", 301],
  ["/podcast/hrebenovka.xml", "/podcasty/hrebenovka/feed/", 301],
  ["/podcast.html", "/podcasty/", 301],
  ["/podcast", "/podcasty/", 301],
  ["/darujte/", "https://www.darujme.cz/darovat/1213575", 302],
  ["/darujme/", "https://www.darujme.cz/darovat/1213575", 302],
  ["/volby", "/volby/2026/", 302],
  ["/clanky/2024", "/clanky/?rok=2024", 302],
  ["/newsletter/", "https://newsletter.ohlasy.info", 302],
] as const;

for (const [source, destination, status] of redirects) {
  test(`Bunny redirects ${source} to ${destination} with ${status}`, async () => {
    const url = new URL(source, baseUrl);
    const response = await fetch(url, { redirect: "manual" });
    const location = response.headers.get("location");
    assert.strictEqual(response.status, status);
    assert.strictEqual(
      location ? new URL(location, url).href : null,
      new URL(destination, baseUrl).href,
    );
  });
}
