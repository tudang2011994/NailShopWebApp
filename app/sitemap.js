// Served at /sitemap.xml: tells Google which pages exist. Add new pages here.
export default function sitemap() {
  const base = "https://www.beeyounail.com";
  return ["", "/menu", "/deals", "/policies"].map((path) => ({
    url: base + path,
    lastModified: new Date(),
  }));
}
