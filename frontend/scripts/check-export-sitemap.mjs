// Test the bytes Netlify serves, not the route generator’s source.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const output = new URL("../out/", import.meta.url);
const xml = await readFile(new URL("sitemap.xml", output), "utf8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert.ok(urls.length > 1, "missing sitemap entries");
assert.equal(new Set(urls.map(String)).size, urls.length, "duplicate sitemap entry");
assert.equal(urls.filter(url => url.pathname === "/compare").length, 1, "missing compare hub");
assert.ok(!urls.some(url => url.pathname.endsWith("/preview")), "noindex previews must stay out");
for (const url of urls) {
  const page = url.pathname === "/" ? "index.html" : url.pathname.slice(1) + ".html";
  const html = await readFile(new URL(page, output), "utf8");
  const links = [...html.matchAll(/<link\b[^>]*\brel="canonical"[^>]*>/g)];
  assert.equal(links.length, 1, page);
  const href = links[0][0].match(/\bhref="([^"]+)"/)?.[1];
  assert.equal(new URL(href).href, url.href, page);
}
console.log(`Verified ${urls.length} sitemap URLs against exported canonicals.`);
