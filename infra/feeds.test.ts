import assert from "node:assert/strict";
import { test } from "node:test";

const baseUrl = "https://static.ohlasy.info";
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
