// Run on your computer only:  npm run collect -- https://your-site.com/gallery [more page urls...]
// Opens each web page, finds every image on it, and adds NEW image URLs to data/gallery-urls.txt.
// Then run `npm run gallery` - it skips logos, icons and anything that isn't a nail photo.
//
// Note: this reads the page's HTML. Sites that build their page with JavaScript after loading
// (Instagram, Facebook, TikTok) return almost no images this way, and they don't allow scraping.
import fs from "node:fs";

const URL_FILE = "data/gallery-urls.txt";

// Image names that are almost never nail photos
const SKIP_WORDS = /(logo|icon|favicon|sprite|avatar|emoji|placeholder|spinner|loading|pixel|badge|banner|button)/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|avif)(\?|#|$)/i;

const pages = process.argv.slice(2);
if (pages.length === 0) {
  console.log("Usage: npm run collect -- https://your-site.com/gallery [more page urls...]");
  process.exit(1);
}

// Read an attribute like src="..." from an HTML tag
function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']+)["']`, "i"));
  return m ? m[1].replace(/&amp;/g, "&").trim() : null;
}

// From srcset="a.jpg 400w, b.jpg 1200w" pick the biggest one
function largestFromSrcset(srcset) {
  return srcset
    .split(",")
    .map((part) => {
      const [url, size = "1x"] = part.trim().split(/\s+/);
      return { url, n: parseFloat(size) || 1 };
    })
    .sort((a, b) => b.n - a.n)[0]?.url;
}

async function collectFromPage(pageUrl) {
  const res = await fetch(pageUrl, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; BeeYouGalleryBuilder/1.0)" },
  });
  if (!res.ok) throw new Error(`page returned status ${res.status}`);
  const html = await res.text();

  const raw = [];
  // <img> tags, including "lazy loading" attributes many sites use
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const srcset = attr(tag, "srcset") || attr(tag, "data-srcset");
    raw.push(
      (srcset && largestFromSrcset(srcset)) ||
        attr(tag, "data-src") ||
        attr(tag, "data-lazy-src") ||
        attr(tag, "data-original") ||
        attr(tag, "src")
    );
  }
  // <source srcset="..."> inside <picture>
  for (const [tag] of html.matchAll(/<source\b[^>]*>/gi)) {
    const srcset = attr(tag, "srcset");
    if (srcset) raw.push(largestFromSrcset(srcset));
  }
  // Links that point straight to an image file: <a href="photo.jpg">
  for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(tag, "href");
    if (href && IMAGE_EXT.test(href)) raw.push(href);
  }

  const urls = new Set();
  for (const r of raw) {
    if (!r || r.startsWith("data:")) continue;
    try {
      const u = new URL(r, pageUrl); // turns "/images/a.jpg" into a full link
      if (!u.protocol.startsWith("http")) continue;
      if (/\.(svg|gif|ico)(\?|#|$)/i.test(u.pathname)) continue;
      if (SKIP_WORDS.test(u.pathname)) continue;
      // Remove tracking text (?utm_source=...) so the same image isn't added twice
      [...u.searchParams.keys()].filter((k) => k.startsWith("utm_")).forEach((k) => u.searchParams.delete(k));
      u.hash = "";
      urls.add(u.href);
    } catch {
      // not a valid link - ignore
    }
  }
  return [...urls];
}

// Links already in the list (so we never add duplicates)
const existingText = fs.existsSync(URL_FILE) ? fs.readFileSync(URL_FILE, "utf8") : "";
const existing = new Set(existingText.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")));

let added = 0;
let output = existingText.replace(/\s*$/, "\n");
for (const page of pages) {
  try {
    const found = await collectFromPage(page);
    const fresh = found.filter((u) => !existing.has(u));
    fresh.forEach((u) => existing.add(u));
    if (fresh.length > 0) {
      output += `\n# From ${page} (${new Date().toISOString().slice(0, 10)})\n${fresh.join("\n")}\n`;
    }
    added += fresh.length;
    console.log(`✅ ${page}: found ${found.length} images, ${fresh.length} new`);
  } catch (err) {
    console.log(`❌ ${page}: ${err.message}`);
  }
}

fs.writeFileSync(URL_FILE, output);
console.log(`Done: added ${added} new image links to ${URL_FILE}. Next: npm run gallery`);
