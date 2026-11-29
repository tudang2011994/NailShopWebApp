// The clickable menu ("quick replies") of the chat widget.
// Runs in the browser only: tapping a button costs nothing and never calls Gemini.
// Only the end of the "Show me nail designs" path (and anything typed) is sent to /api/chat.
//
// Each step has:
//   text    - what the bot says
//   options - the buttons. Each button can have:
//     label  - text on the button (also shown as the customer's message when tapped)
//     next   - id of the next step, or a function (choices) => id
//     set    - values to remember for the design search, e.g. { shape: "almond" }
//     link   - open this URL instead of going to a step
//     search - true: build a design request from the remembered choices and send it to the AI
// The widget adds "⬅ Back" and "🏠 Start over" buttons by itself.

import { BOOKING_URL, PHONE_LINK, SMS_LINK, MAPS_URL } from "@/lib/links";

const BOOK = { label: "📅 Book online", link: BOOKING_URL };
const CALL = { label: "📞 Call (619) 463-1064", link: PHONE_LINK };
const TEXT = { label: "💬 Text us", link: SMS_LINK };
const SEE_DESIGNS = { label: "🎨 See nail designs", next: "design" };

export const START = "start";

export const FLOW = {
  start: {
    text: "Hi! 👋 Welcome to Bee You Nail & Spa. What can I help you with today?",
    options: [
      { label: "📅 Book an appointment", next: "book" },
      { label: "💅 Explore services", next: "services" },
      { label: "🎨 Show me nail designs", next: "design" },
      { label: "💰 Prices & deals", next: "prices" },
      { label: "🕐 Hours & location", next: "hours" },
    ],
  },

  // ---------- Booking ----------
  book: {
    text:
      "Yay, let's get you in! 🐝 You can pick your service, technician and time on our online booking page. " +
      "Prefer to talk to us? Give us a call. Walk-ins are welcome too, but appointments get priority.",
    options: [BOOK, CALL, { label: "🤔 Help me choose a service", next: "services" }],
  },

  // ---------- Services ----------
  services: {
    text: "Here's what we offer. Which one are you curious about?",
    options: [
      { label: "💅 Manicures", next: "svc_manicure" },
      { label: "🦶 Pedicures", next: "svc_pedicure" },
      { label: "✨ Nail extensions & full sets", next: "svc_extensions" },
      { label: "🎨 Nail art & add-ons", next: "svc_addons" },
      { label: "👁️ Eyelashes", next: "svc_lash" },
      { label: "🌸 Facials", next: "svc_facial" },
      { label: "🕯️ Waxing", next: "svc_wax" },
      { label: "📋 Full menu page", link: "/menu" },
    ],
  },

  svc_manicure: {
    text: "Our manicures, from quick refresh to full hand spa:",
    options: [
      { label: "Classic manicure", next: "mani_classic" },
      { label: "European manicure", next: "mani_euro" },
      { label: "Luxury manicure", next: "mani_luxury" },
      { label: "Bee You Signature", next: "mani_signature" },
      { label: "Which one is right for me?", next: "mani_compare" },
    ],
  },
  mani_classic: {
    text:
      "Classic manicure: hand soak, trimming and shaping, cuticle care, lotion massage, warm towel wrap and polish. " +
      "Add gel polish for a glossy finish that lasts for weeks. 💅",
    options: [BOOK, SEE_DESIGNS],
  },
  mani_euro: {
    text:
      "European manicure: everything in the Classic, plus a gentle sugar scrub that leaves your hands soft and smooth.",
    options: [BOOK, SEE_DESIGNS],
  },
  mani_luxury: {
    text:
      "Luxury manicure: everything in the European, plus a warm paraffin wax bath to deeply moisturize your skin.",
    options: [BOOK, SEE_DESIGNS],
  },
  mani_signature: {
    text:
      "Bee You Signature manicure: our ultimate hand spa, with sugar scrub, cooling peppermint mask, " +
      "paraffin wax bath, lotion massage, hot towel wrap and your choice of polish. ✨",
    options: [BOOK, SEE_DESIGNS],
  },
  mani_compare: {
    text:
      "Quick guide:\n• Short on time → Classic\n• Dry or rough hands → European (sugar scrub)\n" +
      "• Very dry hands or winter skin → Luxury (paraffin)\n• Treat yourself → Bee You Signature\n" +
      "Tip: add gel polish to any of them for a chip-free shine that lasts.",
    options: [BOOK, { label: "Back to manicures", next: "svc_manicure" }],
  },

  svc_pedicure: {
    text: "Our pedicures, from simple refresh to full spa escape:",
    options: [
      { label: "Classic pedicure", next: "pedi_classic" },
      { label: "Callus pedicure", next: "pedi_callus" },
      { label: "Deluxe pedicure", next: "pedi_deluxe" },
      { label: "Luxury pedicure", next: "pedi_luxury" },
      { label: "Bee You Signature", next: "pedi_signature" },
      { label: "Which one is right for me?", next: "pedi_compare" },
    ],
  },
  pedi_classic: {
    text: "Classic pedicure: foot soak, nail shaping, cuticle care, lotion massage, warm towel wrap and polish.",
    options: [BOOK, { label: "🎨 See pedicure designs", next: "d_color", set: { service: "pedicure" } }],
  },
  pedi_callus: {
    text: "Callus pedicure: everything in the Classic, plus a callus treatment to smooth rough, hard heels.",
    options: [BOOK, { label: "🎨 See pedicure designs", next: "d_color", set: { service: "pedicure" } }],
  },
  pedi_deluxe: {
    text:
      "Deluxe pedicure: callus treatment, gentle sugar scrub and a refreshing peppermint mask, " +
      "then a warm lotion massage and hot towel wrap.",
    options: [BOOK, { label: "🎨 See pedicure designs", next: "d_color", set: { service: "pedicure" } }],
  },
  pedi_luxury: {
    text:
      "Luxury pedicure: a hydrating jelly soak, sugar scrub, peppermint mask, paraffin wax bath " +
      "and an extended lotion massage. Pure relaxation. 😌",
    options: [BOOK, { label: "🎨 See pedicure designs", next: "d_color", set: { service: "pedicure" } }],
  },
  pedi_signature: {
    text:
      "Bee You Signature pedicure: our ultimate foot spa, with sea salt soak, sugar scrub, mud mask, " +
      "callus treatment, paraffin wax bath and a deep lotion massage. ✨",
    options: [BOOK, { label: "🎨 See pedicure designs", next: "d_color", set: { service: "pedicure" } }],
  },
  pedi_compare: {
    text:
      "Quick guide:\n• Simple refresh → Classic\n• Rough heels → Callus\n• Tired feet → Deluxe (scrub + mask)\n" +
      "• Very dry skin → Luxury (jelly soak + paraffin)\n• The full spa day → Bee You Signature\n" +
      "Any pedicure can be upgraded with gel polish.",
    options: [BOOK, { label: "Back to pedicures", next: "svc_pedicure" }],
  },

  svc_extensions: {
    text: "Want longer, stronger nails? Here are your options:",
    options: [
      { label: "Acrylic full set", next: "ext_acrylic" },
      { label: "Gel-X / soft gel extensions", next: "ext_gelx" },
      { label: "Dip powder", next: "ext_dip" },
      { label: "What's the difference?", next: "ext_compare" },
      { label: "Fill / refill", next: "ext_fill" },
    ],
  },
  ext_acrylic: {
    text:
      "Acrylic full set: the strongest option, great for long or dramatic shapes like coffin and stiletto. " +
      "Longer lengths cost a bit more.",
    options: [BOOK, { label: "🎨 See acrylic designs", next: "d_shape", set: { service: "acrylic", ext: true } }],
  },
  ext_gelx: {
    text:
      "Gel-X / soft gel extensions: lightweight, flexible and natural-looking, " +
      "with a glossy finish. A great pick for a clean, elegant look.",
    options: [BOOK, { label: "🎨 See Gel-X designs", next: "d_shape", set: { service: "gel-x", ext: true } }],
  },
  ext_dip: {
    text:
      "Dip powder: strong, long-lasting color on your natural nails, with no UV light needed. " +
      "Great if you want durable nails without extra length.",
    options: [BOOK, { label: "🎨 See dip designs", next: "d_shape", set: { service: "dip powder" } }],
  },
  ext_compare: {
    text:
      "Quick guide:\n• Acrylic → strongest, best for long and dramatic nails\n" +
      "• Gel-X → lighter and more natural, still adds length\n" +
      "• Dip powder → no extra length, very durable color on your own nails\n" +
      "• Gel manicure → natural nails with long-lasting shine\n" +
      "Not sure? Your technician can recommend one at your visit.",
    options: [
      BOOK,
      { label: "Back to extensions", next: "svc_extensions" },
    ],
  },
  ext_fill: {
    text:
      "Already have acrylic or gel and your nails grew out? Book a fill to rebalance them and keep them looking fresh. " +
      "For a different service or problem, give us a call.",
    options: [BOOK, CALL],
  },

  svc_addons: {
    text: "Make your nails extra special:",
    options: [
      { label: "Nail art & designs", next: "add_art" },
      { label: "French tips", next: "add_french" },
      { label: "Gel polish upgrade", next: "add_gel" },
      { label: "Gel / acrylic removal", next: "add_removal" },
      { label: "Nail repair", next: "add_repair" },
    ],
  },
  add_art: {
    text:
      "From simple accents to hand-painted art, chrome, rhinestones and more. Bring an inspiration photo and " +
      "our techs will recreate it as closely as possible. Price depends on the detail.",
    options: [SEE_DESIGNS, BOOK],
  },
  add_french: {
    text: "A classic that never goes out of style. Add French tips to any manicure, gel or full set, in white or any color you love.",
    options: [
      { label: "🎨 See French tip designs", next: "d_color", set: { service: "", style: "french tip" } },
      BOOK,
    ],
  },
  add_gel: {
    text: "Add gel polish to any manicure or pedicure for a high-shine finish that stays chip-free for weeks.",
    options: [BOOK],
  },
  add_removal: {
    text: "We gently and safely remove gel, dip or acrylic so your natural nails stay healthy.",
    options: [BOOK],
  },
  add_repair: {
    text:
      "Broken or lifted nail? If it's from a service with us, contact us within 7 days for a repair visit. " +
      "Otherwise, book a repair or give us a call.",
    options: [CALL, BOOK],
  },

  svc_lash: {
    text:
      "Eyelash services: lash lifts, tints and extensions, from a natural classic look to full volume. 👁️ " +
      "Ask your lash tech which style suits your eyes.",
    options: [BOOK, CALL],
  },
  svc_facial: {
    text:
      "Facials for all skin types: we cleanse, exfoliate and hydrate to bring back your natural glow. " +
      "Choose deep hydration, anti-aging or a refreshing boost.",
    options: [BOOK, CALL],
  },
  svc_wax: {
    text:
      "Waxing for face and body: eyebrows, lip, chin, arms, legs, back, chest, bikini and Brazilian. " +
      "Smooth skin that lasts.",
    options: [BOOK, CALL],
  },

  // ---------- Prices & info ----------
  prices: {
    text:
      "Good news: our prices are affordable compared to other salons in the El Cajon & La Mesa area, " +
      "with no shortcuts on quality or sanitation. 💕\n" +
      "Prices depend on the service, length and design, so just text us at (833) 743-3605 " +
      "or call (619) 463-1064 and we'll give you an exact quote!",
    options: [TEXT, CALL, { label: "🎉 Current deals", link: "/deals" }, BOOK],
  },
  hours: {
    text:
      "📍 2352 Fletcher Pkwy, El Cajon, CA 92020\n" +
      "🕐 Monday–Saturday: 9 AM–7 PM\n🕐 Tuesday: appointment only\n🕐 Sunday: 10 AM–7 PM\n📞 (619) 463-1064",
    options: [
      { label: "🗺️ Get directions", link: MAPS_URL },
      CALL,
      BOOK,
      { label: "📜 Salon policies", link: "/policies" },
    ],
  },

  // ---------- Design finder ----------
  design: {
    text: "Let's find your perfect look! 💅 First, what kind of nails are you thinking of?",
    options: [
      { label: "Acrylic full set", next: "d_shape", set: { service: "acrylic", ext: true } },
      { label: "Gel-X / soft gel", next: "d_shape", set: { service: "gel-x", ext: true } },
      { label: "Gel manicure (my own nails)", next: "d_shape", set: { service: "gel", ext: false } },
      { label: "Dip powder", next: "d_shape", set: { service: "dip powder", ext: false } },
      { label: "Pedicure / toes", next: "d_color", set: { service: "pedicure", ext: false } },
      { label: "Not sure, just inspire me", next: "d_color", set: { service: "", ext: false } },
    ],
  },
  d_shape: {
    text: "Which nail shape do you like?",
    options: [
      { label: "Square", set: { shape: "square" }, next: afterShape },
      { label: "Squoval", set: { shape: "squoval" }, next: afterShape },
      { label: "Round", set: { shape: "round" }, next: afterShape },
      { label: "Oval", set: { shape: "oval" }, next: afterShape },
      { label: "Almond", set: { shape: "almond" }, next: afterShape },
      { label: "Coffin / ballerina", set: { shape: "coffin" }, next: afterShape },
      { label: "Stiletto", set: { shape: "stiletto" }, next: afterShape },
      { label: "Not sure 🤔", next: "d_shape_help" },
    ],
  },
  d_shape_help: {
    text:
      "Here's a quick guide:\n• Square: bold and modern, great for French tips\n" +
      "• Squoval: square with soft corners, strong and easy to wear\n" +
      "• Round / oval: natural, elegant and best for short nails\n" +
      "• Almond: slims and lengthens your fingers\n" +
      "• Coffin: trendy and glam, best on medium to long nails\n" +
      "• Stiletto: pointed and dramatic, best on long nails\n" +
      "Want me to skip the shape?",
    options: [
      { label: "Show me the shapes again", next: "d_shape" },
      { label: "Skip shape", set: { shape: "" }, next: afterShape },
    ],
  },
  d_length: {
    text: "How long would you like them? (Longer lengths cost a bit more.)",
    options: [
      { label: "Short", set: { length: "short" }, next: "d_color" },
      { label: "Medium", set: { length: "medium-length" }, next: "d_color" },
      { label: "Long", set: { length: "long" }, next: "d_color" },
      { label: "Extra long", set: { length: "extra long" }, next: "d_color" },
    ],
  },
  d_color: {
    text: "Love it! Which colors are you drawn to?",
    options: [
      { label: "Nude / neutral", set: { color: "nude" }, next: "d_style" },
      { label: "Pink", set: { color: "pink" }, next: "d_style" },
      { label: "Red", set: { color: "red" }, next: "d_style" },
      { label: "Black / dark", set: { color: "black" }, next: "d_style" },
      { label: "White / milky", set: { color: "white" }, next: "d_style" },
      { label: "Pastel", set: { color: "pastel" }, next: "d_style" },
      { label: "Bold / neon", set: { color: "bright neon" }, next: "d_style" },
      { label: "Glitter / chrome", set: { color: "glitter" }, next: "d_style" },
      { label: "Any color", set: { color: "" }, next: "d_style" },
    ],
  },
  d_style: {
    text: "What style or finish?",
    options: [
      { label: "Plain & glossy", set: { style: "plain glossy" }, next: "d_occasion" },
      { label: "French tip", set: { style: "french tip" }, next: "d_occasion" },
      { label: "Ombré", set: { style: "ombre" }, next: "d_occasion" },
      { label: "Chrome / cat-eye", set: { style: "chrome" }, next: "d_occasion" },
      { label: "Rhinestones / gems", set: { style: "rhinestones" }, next: "d_occasion" },
      { label: "Floral / hand-painted", set: { style: "flower art" }, next: "d_occasion" },
      { label: "Matte", set: { style: "matte" }, next: "d_occasion" },
      { label: "Surprise me ✨", set: { style: "" }, next: "d_occasion" },
    ],
  },
  d_occasion: {
    text: "Last one! Is it for a special occasion?",
    options: [
      { label: "Everyday", set: { occasion: "" }, search: true },
      { label: "Wedding / bridal 👰", set: { occasion: "for a wedding" }, search: true },
      { label: "Holiday 🎄", set: { occasion: "for the holidays" }, search: true },
      { label: "Vacation 🌴", set: { occasion: "for a vacation" }, search: true },
      { label: "Birthday / party 🎉", set: { occasion: "for a party" }, search: true },
    ],
  },
};

// Extensions get a length question; natural nails skip it.
function afterShape(choices) {
  return choices.ext ? "d_length" : "d_color";
}

/** Work out the next step id of a button. */
export function nextStep(option, choices) {
  return typeof option.next === "function" ? option.next(choices) : option.next;
}

/**
 * Turn the remembered choices into the message sent to the AI,
 * e.g. "Show me nude almond medium-length acrylic nails with french tip for a wedding".
 */
export function designRequest(c) {
  const service = { pedicure: "toenails", gel: "gel nails", "dip powder": "dip powder nails" }[c.service]
    ?? (c.service ? `${c.service} nails` : "nails");
  const words = [c.color, c.shape, c.length, service].filter(Boolean).join(" ");
  const style = c.style ? ` with ${c.style} design` : "";
  const occasion = c.occasion ? ` ${c.occasion}` : "";
  return `Show me ${words}${style}${occasion}`;
}

/**
 * A button that opens Pinterest's search for the chosen look (linking is fine; copying their photos is not).
 * e.g. "nude almond medium-length acrylic nails french tip"
 */
export function pinterestButton(c) {
  const words = designRequest(c).replace(/^Show me /, "").replace(/ design/, "").replace(/ for (a |the )?/, " ");
  return {
    label: "📌 More ideas on Pinterest",
    link: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(words)}`,
  };
}

/** Buttons shown under the AI's design answer. */
export const AFTER_DESIGN = [
  { label: "🎨 Try another style", next: "d_style" },
  { label: "🌈 Change color", next: "d_color" },
  { label: "📅 Book this look", link: BOOKING_URL },
];

/** Buttons shown under any other AI answer (when the customer typed a question). */
export const AFTER_ANSWER = [{ label: "📅 Book online", link: BOOKING_URL }];
