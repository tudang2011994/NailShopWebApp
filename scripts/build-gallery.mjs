// Run on your computer only: npm run gallery
// Reads image URLs from data/gallery-urls.txt. For each image, Gemini writes a short
// caption, and the caption is turned into numbers (an embedding).
// Saves { src, caption, embedding } for every photo to data/gallery.json.
// The website only reads data/gallery.json - it never runs this script.
import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";

const URL_FILE = "data/gallery-urls.txt";
const OUT_FILE = "data/gallery.json";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Read the URL list (skip empty lines and # comments)
const urls = fs.readFileSync(URL_FILE, "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"));

// Reuse old results so we only embed NEW urls (saves time and money).
// An empty or damaged file (e.g. from a stopped run) just means "start fresh" instead of crashing.
function loadOld() {
  if (!fs.existsSync(OUT_FILE)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(OUT_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    console.log(`⚠️  ${OUT_FILE} is empty or damaged - starting fresh.`);
    return [];
  }
}
const done = new Map(loadOld().map((p) => [p.src, p]));

// Save the photos that are still in the URL list, in list order.
// Runs after every photo, so stopping the script (or running out of quota) keeps finished work.
// Writes to a temporary file first, then swaps it in, so a half-written file never replaces a good one.
function save() {
  const entries = urls.filter((u) => done.has(u)).map((u) => done.get(u));
  fs.writeFileSync(OUT_FILE + ".tmp", JSON.stringify(entries));
  fs.renameSync(OUT_FILE + ".tmp", OUT_FILE);
  return entries;
}

for (const url of urls) {
  // Already done (or already rejected as "not a nail photo") - don't pay for it again
  if (done.get(url)?.caption || done.get(url)?.skip) continue;

  try {
    // 1. Download the image (some sites, like Wikimedia, require a User-Agent)
    const res = await fetch(url, { headers: { "User-Agent": "BeeYouGalleryBuilder/1.0" } });
    const mimeType = (res.headers.get("content-type") || "").split(";")[0];
    if (!res.ok || !mimeType.startsWith("image/")) {
      throw new Error(`not an image (status ${res.status}, type "${mimeType}")`);
    }
    const bytes = Buffer.from(await res.arrayBuffer());

    // Tiny files are icons or thumbnails, not useful photos
    if (bytes.length < 8 * 1024) {
      done.set(url, { src: url, skip: "too small" });
      save();
      console.log("⏭️  skipped (too small)", url);
      continue;
    }
    const data = bytes.toString("base64");

    // 2. Ask Gemini to describe the nail design in one line (or reject it if it isn't nails)
    const cap = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        { inlineData: { mimeType, data } },
        {
          text:
            "If this photo does not clearly show a finished manicure or pedicure nail design " +
            "(for example a logo, a room, a product, a face, or nails too small to see), reply only: NOT_NAILS. " +
            "Otherwise describe the nail design in one short line for a salon catalog: " +
            "colors, finish, nail shape and length, style (e.g. french, ombre, chrome) and decorations. " +
            "Only the description, no extra words.",
        },
      ],
    });
    const caption = cap.text.trim();

    if (caption.includes("NOT_NAILS")) {
      done.set(url, { src: url, skip: "not nails" });
      save();
      console.log("⏭️  skipped (not a nail photo)", url);
      continue;
    }

    // 3. Turn the caption into numbers (text-to-text search matches much better than text-to-photo).
    // The "title: ... | text: ..." prefix marks it as a document; lib/gallery.js marks questions as queries.
    const emb = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: `title: none | text: ${caption}`,
      config: { outputDimensionality: 768 },
    });

    // 4. Save url + caption + rounded numbers
    const embedding = emb.embeddings[0].values.map((v) => Math.round(v * 1e5) / 1e5);
    done.set(url, { src: url, caption, embedding });
    save();
    console.log("✅", caption, "\n  ", url);
  } catch (err) {
    // Not saved, so the next run tries this url again
    console.log("❌ failed (will retry next run)", url, "-", err.message);
  }
}

const result = save(); // also drops photos whose links were removed from the URL list
const kb = Math.round(fs.statSync(OUT_FILE).size / 1024);
const used = result.filter((p) => p.embedding).length;
console.log(`Done: ${used} nail photos (${result.length - used} skipped), ${kb} KB → ${OUT_FILE}`);
