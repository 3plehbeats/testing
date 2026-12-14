// One-time plain text migration. Never copy scripts, markup or third-party embeds.
import { load } from "cheerio";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { defaults } from "./app/content.js";
import { directory } from "./app/routes.js";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const db = new DatabaseSync(process.env.DB_PATH || "sit.sqlite");
db.exec("CREATE TABLE IF NOT EXISTS sections(k TEXT PRIMARY KEY,v TEXT)");
const data = structuredClone(defaults),
  report = [],
  changed = new Set();
const clean = (s) => s.replace(/\s+/g, " ").trim();
const txt = (x) => clean(x.text());
const lines = (nodes) =>
  nodes
    .toArray()
    .map((e, i) => txt(nodes.eq(i)))
    .filter(Boolean);
const update = (key, rows, title) => {
  if (!rows.length) return;
  data[key][3] = false;
  data[key][2] = rows;
  if (title) data[key][1] = title;
  changed.add(key);
};
function home($) {
  const h = lines($("main h2")),
    first = txt($("main p").first());
  if (h.length < 7 || !first) throw Error("Unknown homepage format");
  const i = h[0].indexOf(" ");
  Object.assign(data.site, {
    headline: h[0].slice(0, i),
    accent: h[0].slice(i + 1),
    intro: first,
    label: txt($("header p").first()) || data.site.label,
  });
  changed.add("site");
  for (const [key, index] of Object.entries({
    services: 1,
    about: 2,
    values: 3,
    work: 4,
    process: 5,
    testimonials: 6,
    insights: 7,
  })) {
    if (h[index]) {
      data[key][1] = h[index];
      changed.add(key);
    }
  }
  data.site.contact =
    lines($("main h3")).find((x) => x.includes("Free Consultation")) ||
    data.site.contact;
  const previews = lines($("main .pxl-post--content"));
  $("main .pxl-post--title a").each((i, e) => {
    const slug = $(e).attr("href")?.split("/").filter(Boolean).pop();
    const row = [...data.services[2], ...data.work[2]].find(
      (a) => a[2] === slug,
    );
    if (row && previews[i]) row[4] = previews[i];
  });
  const tabs = lines($("main .pxl-tabs--content p"));
  if (tabs.length >= 2)
    update("about", [
      ["SIT Consulting", lines($("main p"))[2]],
      ["Our Mission", tabs[0]],
      ["Our Vision", tabs[1]],
    ]);
  const pair = (titles, desc) =>
    titles.map((t, i) => [t, desc[i]]).filter((a) => a[1]);
  update(
    "process",
    pair(lines($("main h5.pxl-title")), lines($("main .pxl-desc"))),
  );
  const titles = lines($("main h4.pxl-item--title")).slice(0, 4);
  const paras = lines($("main p"));
  const start = paras.findIndex((s) => /continuous improvement/i.test(s));
  if (start >= 0 && titles.length === 4)
    update("values", pair(titles, paras.slice(start + 1, start + 5)));
  const plans = [];
  $("main .pxl-item--price").each((_, e) => {
    const block = $(e).closest(".content-inner"),
      name = txt(block.find("h4"));
    if (name && !plans.some((a) => a[0] === name))
      plans.push([
        name,
        [
          txt(block.find(".pxl-item-description")),
          ...lines(block.find(".content")),
        ].join("\n"),
        txt($(e)),
      ]);
  });
  update("pricing", plans);
  const quotes = [];
  $("main .pxl-item--desc").each((_, e) => {
    const card = $(e).parent().parent(),
      name = txt(card.find("h3").first());
    if (name && !quotes.some((a) => a[0] === name))
      quotes.push([name, txt($(e))]);
  });
  update("testimonials", quotes);
}
function blocks($) {
  const main = $("main").first();
  main
    .find(
      "script,style,form,noscript,nav,.comments-area,.single-next-prev-nav,.pxl-sidebar,.pxl-post--meta,.pxl-item--price,.pxl-testimonial-carousel,svg",
    )
    .remove();
  const nodes = main
    .find(
      "h2,h3,h4,h5,h6,p,.pxl-item--desc,.pxl-item-content,.pxl-accordion--title,.pxl-accordion--content,li",
    )
    .filter((_, e) => !$(e).find("h2,h3,h4,h5,h6,p,li").length);
  const out = [];
  for (const e of nodes) {
    const value = txt($(e));
    if (!value || value.length < 3 || value === out.at(-1)?.text) continue;
    out.push({
      text: value,
      heading: /^h/.test(e.name) || $(e).hasClass("pxl-accordion--title"),
    });
  }
  return out;
}
function pairs(items) {
  const rows = [];
  for (const { text, heading } of items) {
    if (heading) rows.push([text, ""]);
    else if (rows.length) rows.at(-1)[1] += (rows.at(-1)[1] ? "\n" : "") + text;
  }
  return rows.filter(([t, b]) => b && t.length <= 300);
}
async function migrate(r) {
  let html;
  const rec = { url: r.url };
  report.push(rec);
  try {
    if (process.env.HTML_DIR) {
      html = readFileSync(
        process.env.HTML_DIR +
          "/" +
          (r.url === "/" ? "home" : r.url.replaceAll("/", "_")),
        "utf8",
      );
    } else {
      const res = await fetch("https://sitconsulting.com.ng" + r.url, {
        signal: AbortSignal.timeout(90000),
        redirect: "error",
      });
      if (!res.ok) throw Error("HTTP " + res.status);
      html = await res.text();
    }
    const $ = load(html);
    if (r.key === "shop") {
      const title = txt($("h1.wp-block-heading").first()),
        note = txt($("p.wp-block-paragraph").first());
      if (!title || !note) throw Error("No shop notice");
      update("shop", [[title, note]]);
      rec.status = "parsed";
      return;
    }
    if (!$("main").length) throw Error("Missing main content");
    if (r.key === "contact") {
      const heading = txt($("main h2").first()),
        desc = txt($("main p").first());
      if (!heading || !desc) throw Error("Missing contact copy");
      data.site.contactHeading = heading;
      data.site.contactIntro = desc;
      changed.add("site");
    } else if (r.key === "home") home($);
    else {
      const parts = blocks($);
      if (parts.some((a) => /lorem ipsum/i.test(a.text)))
        rec.review = "Placeholder text in source";
      if (r.entry) {
        const row = data[r.key][2].find((a) => a[2] === r.entry[2]);
        if (r.key === "insights") {
          const start = parts.findIndex(
            (a) => !a.heading && a.text.length > 65,
          );
          if (start > 0) parts.splice(0, start);
        }
        if (parts[0]?.text === r.title) parts.shift();
        const stop = parts.findIndex((a) =>
          /^(our pricing plan|related posts|related projects|leave a comment|testimonial|ready to transform)/i.test(
            a.text,
          ),
        );
        const section = stop > 0 ? parts.slice(0, stop) : parts;
        const intro = section.find((a) => !a.heading && a.text.length > 35);
        if (!intro) throw Error("Missing description");
        row[1] = intro.text;
        row[3] =
          section
            .filter((a) => a !== intro)
            .map((a) => a.text)
            .join("\n\n") || intro.text;
        changed.add(r.key);
      } else if (r.key === "bootcamp") {
        const tracks = pairs(parts).filter((a) =>
          /development|enterprise solutions|cloud computing|consulting & strategy|ui\/ux|quality assurance|facilitation/i.test(
            a[0],
          ),
        );
        if (tracks.length) update("bootcamp", tracks);
        update(
          "curriculum",
          lines($("main .pxl-title"))
            .map((t, i) => [t, lines($("main .pxl-desc"))[i]])
            .filter((a) => a[1]),
        );
      } else if (r.key === "faq") {
        const answers = lines($("main .pxl-accordion--content"));
        const rows = lines($("main .pxl-accordion--title"))
          .map((q, i) => [q, answers[i]])
          .filter((a) => a[1]);
        if (new Set(answers).size < answers.length)
          rec.review = "Repeated answers on source FAQ";
        if (!rows.length) throw Error("FAQ format not recognised");
        update("faq", rows.slice(0, 5), "General Information");
        update("support", rows.slice(5), "Technical & Support");
      } else if (r.key === "industries" || r.key === "team") {
        const rows =
          r.key === "industries"
            ? Array.from(
                new Map(
                  pairs(parts).filter((a) =>
                    data.industries[2].some((b) => a[0] === b[0]),
                  ),
                ).entries(),
              )
            : pairs(parts).filter(
                (a) =>
                  !/^why choose|^our team|our values|^teamwork|^honest|performance driven|^empathy/i.test(
                    a[0],
                  ),
              );
        if (!rows.length) throw Error("No matching entries");
        update(r.key, rows);
      }
    }
    rec.status = "parsed";
  } catch (e) {
    rec.status = "fallback";
    rec.error = e.message;
  }
  console.log(rec.url, rec.status, rec.error || "");
}
const queue = directory(defaults).filter(
  (r) =>
    r.entry ||
    [
      "home",
      "bootcamp",
      "faq",
      "industries",
      "team",
      "shop",
      "contact",
    ].includes(r.key),
);
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (queue.length) await migrate(queue.shift());
  }),
);
const saved = [],
  skipped = [];
db.exec("CREATE TABLE IF NOT EXISTS imports(k TEXT PRIMARY KEY,v TEXT)");

db.exec("BEGIN IMMEDIATE");
try {
  for (const k of changed) {
    const v = data[k];
    if (!v || !Object.hasOwn(defaults, k)) continue;
    const last = db.prepare("SELECT v FROM imports WHERE k=?").get(k);
    const existing = db.prepare("SELECT v FROM sections WHERE k=?").get(k);
    if (existing && existing.v !== last?.v) {
      skipped.push(k);
      continue;
    }
    if (existing && ["services", "work", "insights"].includes(k)) {
      const prev = JSON.parse(existing.v);
      for (const row of v[2]) {
        const source = report.find((a) => a.url.endsWith("/" + row[2] + "/"));
        const old = prev[2].find((a) => a[2] === row[2]);
        if (old && source?.status === "fallback")
          row.splice(0, row.length, ...old);
      }
    }
    const insert = db
      .prepare("INSERT OR REPLACE INTO sections VALUES(?,?)")
      .run(k, JSON.stringify(v));
    db.prepare("INSERT OR REPLACE INTO imports VALUES(?,?)").run(
      k,
      JSON.stringify(v),
    );
    (insert.changes ? saved : skipped).push(k);
  }
  db.exec("COMMIT");
} catch (e) {
  db.exec("ROLLBACK");
  throw e;
}
db.close();
writeFileSync(
  "import-report.json",
  JSON.stringify({ saved, skipped, report }, null, 2),
);
console.log(
  "Imported:",
  saved.join(", "),
  "Existing sections preserved:",
  skipped.join(", "),
  "See import-report.json.",
);
