export const pages = {
  home: [
    "Home",
    "",
    [
      "services",
      "about",
      "values",
      "work",
      "process",
      "pricing",
      "faq",
      "team",
      "testimonials",
      "insights",
    ],
  ],
  about: [
    "About Us",
    "about-us",
    ["about", "values", "process", "team", "testimonials"],
  ],
  team: ["Our Team", "our-team", ["team", "values", "about", "testimonials"]],
  services: [
    "Service One",
    "service-one",
    ["services", "process", "work", "testimonials"],
  ],
  work: ["Case Study 1", "case-study", ["work"]],
  pricing: ["Pricing Plan", "pricing-plan", ["pricing", "faq"]],
  bootcamp: ["Bootcamp", "bootcamp", ["bootcamp", "curriculum"]],
  insights: ["Blog", "blog-grid", ["insights"]],
  industries: ["Industries", "industrie", ["industries"]],
  faq: ["FAQ", "faq", ["faq", "support"]],
  shop: ["Shop", "shop", ["shop"]],
  contact: ["Contact Us", "contact-us", []],
};
export const collections = {
  services: "service/",
  work: "portfolio/",
  insights: "",
};
export function directory(data) {
  const enabled = (k) => data[k] && !data[k][3] && data[k][2].length;
  const routes = Object.entries(pages)
    .filter(
      ([key]) =>
        ["home", "contact"].includes(key) ||
        (key === "team" && !data.team[3]) ||
        enabled(key),
    )
    .map(([key, [title, path, blocks]]) => ({
      key,
      title,
      url: path ? "/" + path + "/" : "/",
      blocks: blocks.filter(enabled),
    }));
  for (const [key, prefix] of Object.entries(collections)) {
    if (!enabled(key)) continue;
    for (const entry of data[key][2]) {
      const [title, summary, slug, body] = entry;
      if (slug && /^[a-z0-9-]+$/.test(slug))
        routes.push({
          key,
          title,
          url: "/" + prefix + slug + "/",
          summary,
          body,
          entry,
          blocks: (key === "services"
            ? ["process", "pricing", "faq"]
            : []
          ).filter(enabled),
        });
    }
  }
  return routes;
}
