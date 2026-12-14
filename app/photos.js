import { db } from "./db";
import { directory } from "./routes";
const covers = {
  home: "business",
  about: "office",
  team: "team",
  services: "laptop",
  work: "meeting",
  pricing: "data",
  bootcamp: "class",
  faq: "hero",
  shop: "mobile",
  contact: "office",
  industries: "network",
  insights: "code",
};
const details = {
  "artificial-intelligence": "ai",
  "chatbot-automation": "robot",
  "it-consulting": "cloud",
  cybersecurity: "security",
  "data-analytics": "data",
  "cloud-solutions": "meeting",
  "mobile-app-development": "mobile",
  "software-development": "code",
  "ui-ux-design": "design",
  "cybersercurity-keeps": "network",
  "real-time-threat-detection": "security",
  "mobile-application": "mobile",
  "cloud-os-upgrade-seamlessly": "cloud",
  "creative-team-in-strategy-session": "team",
  "branding-product-design-2": "design",
  "smart-campaign-performance-analytics": "data",
  "harnessing-cloud-solutions-to-drive-innovation": "network",
  "cloud-vs-on-premise-which-is-right-for-your-business": "cloud",
  "the-ultimate-guide-to-cybersecurity-for-small-businesses": "security",
  "empowering-digital-transformation-with-cloud-solutions": "robot",
  "optimizing-business-operations-with-cloud-computing": "hero",
  "adopting-cloud-strategies-for-scalable-growth": "laptop",
};
export function photos(data) {
  const saved = new Map(
    db()
      .prepare("SELECT slot,version FROM photos")
      .all()
      .map((r) => [r.slot, r.version]),
  );
  const branding = Object.fromEntries(
    ["logo", "favicon"].map((slot) => [
      slot,
      {
        title: slot === "logo" ? "Header and footer logo" : "Browser favicon",
        custom: saved.has(slot),
        src: saved.has(slot)
          ? "/media/" + slot + "/?v=" + saved.get(slot)
          : "/images/" + slot + ".png",
      },
    ]),
  );
  return {
    ...branding,
    ...Object.fromEntries(
      directory(data).map((r) => {
        const slug = r.entry?.[2],
          slot = slug ? r.key + "-" + slug : r.key;
        const file =
          slug && Object.hasOwn(details, slug)
            ? details[slug]
            : covers[r.key] || "office";
        return [
          slot,
          {
            title: r.title,
            custom: saved.has(slot),
            src: saved.has(slot)
              ? "/media/" + slot + "/?v=" + saved.get(slot)
              : "/images/" + file + ".jpg",
          },
        ];
      }),
    ),
  };
}
