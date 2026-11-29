import { GoogleGenAI } from "@google/genai";
// Built on your computer by `npm run gallery`. Importing it (instead of reading the file
// at runtime) makes Next.js bundle it, so it also works on Vercel.
import gallery from "@/data/gallery.json";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Tuned on 3 test photos only - adjust once the gallery has your real photos.
// Photos scoring below MIN_SCORE are treated as "no match"
// (in testing, real matches scored 0.70-0.81 and wrong photos 0.64-0.70).
const MIN_SCORE = 0.7;
// Also drop photos much weaker than the best one, so a strong match isn't padded with weak ones.
const MAX_GAP = 0.05;

function length(vec) {
  let sum = 0;
  for (const v of vec) sum += v * v;
  return Math.sqrt(sum);
}

// Work out each photo's vector length once, when the server starts, not on every search
// Entries marked "skip" (logos, icons, non-nail photos) are kept in the file only so the
// build script doesn't pay to check them again - leave them out of the search.
const photos = gallery.filter((p) => p.embedding).map((p) => ({
  src: p.src,
  caption: p.caption,
  embedding: p.embedding,
  len: length(p.embedding),
}));

// Cosine similarity: how close two vectors point in the same direction (higher = more similar)
function similarity(a, aLen, b, bLen) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot / (aLen * bLen);
}

/**
 * Find gallery photos that match the customer's words.
 * @param {string} query - e.g. "pink french tips with glitter"
 * @param {number} [limit=3] - maximum number of photos to return
 * @returns {Promise<Array<{src: string, caption: string, score: number}>>} best matches first; empty if nothing is close enough
 */
export async function searchGallery(query, limit = 3) {
  if (photos.length === 0) return [];

  // Turn the question into numbers. The "task: ... | query: ..." prefix marks it as a search query.
  const res = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: `task: search result | query: ${query}`,
    config: { outputDimensionality: 768 }, // must match the script
  });
  const q = res.embeddings[0].values;
  const qLen = length(q);

  const ranked = photos
    .map((p) => ({ src: p.src, caption: p.caption, score: similarity(q, qLen, p.embedding, p.len) }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0].score;
  return ranked
    .filter((p) => p.score >= MIN_SCORE && p.score >= best - MAX_GAP)
    .slice(0, limit);
}
