// Run on your computer only:  npm run upload -- "C:\path\to\photo1.jpg" "C:\path\to\folder" ...
// Uploads photos to Cloudinary (folder "nail-designs") and adds their links to data/gallery-urls.txt.
// Then run `npm run gallery` to write captions and build the search file.
//
// Only upload photos you're allowed to use on a business website:
// your own salon's work, or free-license photos (e.g. Unsplash). Not Pinterest, Getty, magazines.
//
// Needs in .env.local: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const URL_FILE = "data/gallery-urls.txt";
const FOLDER = "nail-designs";
// Served at max 1200px wide as JPEG with automatic quality: small and fast in the chat,
// and a format Gemini can read when building captions.
const DELIVERY = "c_limit,w_1200,q_auto,f_jpg";

const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
if (!cloud || !key || !secret) {
  console.log("Missing CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET in .env.local");
  process.exit(1);
}

// Collect files (a folder argument means every image inside it)
const files = process.argv.slice(2).flatMap((p) =>
  fs.statSync(p).isDirectory()
    ? fs.readdirSync(p).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => path.join(p, f))
    : [p]
);
if (files.length === 0) {
  console.log('Usage: npm run upload -- "C:\\path\\to\\photo.jpg" ["more files or folders"]');
  process.exit(1);
}

// Cloudinary signs requests with SHA-1 of the sorted parameters + the secret
function sign(params) {
  const text = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return crypto.createHash("sha1").update(text + secret).digest("hex");
}

// A safe, readable name: "allison-christine-Ppwrie5MhDQ-unsplash.jpg" -> "allison-christine-ppwrie5mhdq-unsplash"
function publicId(file) {
  return path.parse(file).name.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

const existingText = fs.existsSync(URL_FILE) ? fs.readFileSync(URL_FILE, "utf8") : "";
const existing = new Set(existingText.split("\n").map((l) => l.trim()));
const added = [];

for (const file of files) {
  const params = { folder: FOLDER, overwrite: "false", public_id: publicId(file), timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, String(v));
  form.append("api_key", key);
  form.append("signature", sign(params));
  form.append("file", new Blob([fs.readFileSync(file)]), path.basename(file));

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `status ${res.status}`);
    const url = `https://res.cloudinary.com/${cloud}/image/upload/${DELIVERY}/${data.public_id}.jpg`;
    if (!existing.has(url)) {
      added.push(url);
      existing.add(url);
    }
    console.log("✅", path.basename(file), "->", url);
  } catch (err) {
    console.log("❌", path.basename(file), "-", err.message);
  }
}

if (added.length > 0) {
  const block = `\n# Uploaded to Cloudinary (${new Date().toISOString().slice(0, 10)})\n${added.join("\n")}\n`;
  fs.writeFileSync(URL_FILE, existingText.replace(/\s*$/, "\n") + block);
}
console.log(`Done: ${added.length} new link(s) added to ${URL_FILE}. Next: npm run gallery`);
