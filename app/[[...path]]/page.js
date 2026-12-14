import {
  ArrowUpRight,
  ArrowDown,
  CodeXml,
  ShieldCheck,
  ChartColumn,
  PenTool,
  Smartphone,
  Bot,
  Menu,
} from "lucide-react";
import { content } from "../db";
import { contact } from "../actions";
import { photos } from "../photos";
export const dynamic = "force-dynamic";

import { directory, collections } from "../routes";
import { notFound } from "next/navigation";
async function resolve(params) {
  const data = content(),
    routes = directory(data),
    path = (await params).path;
  const route = routes.find(
    (r) => r.url === (path ? "/" + path.join("/") + "/" : "/"),
  );
  if (!route) notFound();
  return { data, route, routes };
}
export async function generateMetadata({ params }) {
  const { route, data } = await resolve(params);
  return {
    title: route.title + " | " + data.site.brand,
    description: route.summary || data.site.intro,
  };
}
export default async function Website({ params, searchParams }) {
  const { data, route, routes } = await resolve(params),
    q = await searchParams;
  const { site: s, ...sections } = data;
  const pics = photos(data);
  const cover =
    pics[route.entry ? route.key + "-" + route.entry[2] : route.key];
  const main = (k) => routes.find((r) => r.key === k && !r.entry);
  const visible = (k) => !!main(k);
  const link = (r) =>
    r && (
      <a
        key={r.url}
        href={r.url}
        aria-current={r.url === route.url ? "page" : undefined}
      >
        {r.title}
      </a>
    );
  const logo = (
    <a href="/" className={pics.logo.custom?"logo customBrand":"logo"}>
      <img className="brandImage" src={pics.logo.src} alt={s.brand} />
    </a>
  );
  const list = routes.filter((r) => !r.entry);
  const menu = (
    <>
      {link(main("about"))}
      {main("services") && (
        <details className="servicesMenu">
          <summary>Services</summary>
          <div>
            {routes
              .filter(
                (r) =>
                  r.entry &&
                  r.key === "services" &&
                  r.entry[2] !== "cybersercurity-keeps",
              )
              .map((r) =>
                link(
                  r.entry[2] === "ui-ux-design" ? { ...r, title: "UI/UX" } : r,
                ),
              )}
            {link(main("industries"))}
          </div>
        </details>
      )}
      {link(main("bootcamp"))}
      {link(main("insights"))}
      {link(main("contact"))}
    </>
  );
  const parent = route.entry && main(route.key);
  return (
    <>
      <header>
        <div className="container bar">
          {pics.logo.custom?logo:<a href="/" className="logo"><img src="/images/logo-color.png" alt={s.brand} className="brandImage"/></a>}
          <nav>{menu}</nav>
          {s.phone && (
            <a
              className="phone"
              href={"tel:" + s.phone.replace(/[^+0-9]/g, "")}
            >
              Contact Us 24/7
              <br />
              {s.phone}
            </a>
          )}
          <a className="cta" href="/contact-us/">
            Free Consultation <ArrowUpRight size={18} />
          </a>
          <details className="mobile">
            <summary aria-label="Menu">
              <Menu />
            </summary>
            <div>{menu}</div>
          </details>
        </div>
      </header>
      <main>
        {route.key === "home" ? (
          <div className="hero">
            <div className="container position-relative">
              <img
                className="featurePhoto"
                alt=""
                src={cover.src}
                fetchPriority="high"
              />
              <div className="copy">
                <small>{s.label}</small>
                <h1>
                  {s.headline} <em>{s.accent}</em>
                </h1>
                <p>{s.intro}</p>
                <div className="d-flex gap-4 align-items-center flex-wrap">
                  <a className="cta" href="/contact-us/">
                    {s.quoteButton} <ArrowUpRight size={19} />
                  </a>
                  {visible("services") && (
                    <a href="/service-one/">
                      {s.serviceButton} <ArrowDown size={17} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mast">
            <img
              className="mastPhoto"
              src={cover.src}
              alt=""
              fetchPriority="high"
            />
            <div className="container">
              <div>
                <a href="/">Home</a> /{" "}
                {parent && (
                  <>
                    <a href={parent.url}>{parent.title}</a> /{" "}
                  </>
                )}
                {route.title}
              </div>
              <h1>{route.title}</h1>
              {route.summary && <p>{route.summary}</p>}
            </div>
          </div>
        )}
        {route.entry && (
          <section>
            <div className="container reading">
              <small>
                {route.key === "services"
                  ? "Service overview"
                  : route.key === "work"
                    ? "Case study"
                    : "Insights"}
              </small>
              {(route.body || route.summary)
                .split(/\n\n+/)
                .map((line, i) =>
                  line.length < 72 && !/[.?!]$/.test(line) ? (
                    <h3 key={i}>{line}</h3>
                  ) : (
                    <p key={i}>{line}</p>
                  ),
                )}
              <a href="/contact-us/" className="cta">
                Discuss with our team ↗
              </a>
            </div>
          </section>
        )}
        {route.blocks
          .map((k) => [k, sections[k]])
          .map(
            ([k, [label, title, rows]]) =>
              sections[k][2].length > 0 && (
                <section key={k} id={k}>
                  <div className="container">
                    <small>{label}</small>
                    <div className="sectionTitle"><h2>{title}</h2>
                    {route.key==="home"&&main(k)&&<a className="more" href={main(k).url}>{({services:"All services",work:"All case studies",insights:"All articles",about:"About us",pricing:"View pricing",team:"Meet the team",faq:"All questions"})[k]||main(k).title} <ArrowUpRight size={18}/></a>}</div>
                    {["about", "team", "bootcamp"].includes(k) &&
                      pics[k] &&
                      route.key !== k && (
                        <img
                          loading="lazy"
                          className="widePhoto"
                          src={pics[k].src}
                          alt=""
                        />
                      )}
                    {["faq", "support"].includes(k) ? (
                      rows.map(([a, b], i) => (
                        <details key={i}>
                          <summary>{a}</summary>
                          <p>{b}</p>
                        </details>
                      ))
                    ) : (
                      <div
                        className="tiles"
                        style={{ "--cols": rows.length === 2 ? 2 : 3 }}
                      >
                        {rows.map(([a, b, p, , excerpt], i) => {
                          const Icon = [
                            CodeXml,
                            ShieldCheck,
                            ChartColumn,
                            PenTool,
                            Smartphone,
                            Bot,
                          ][i % 6];
                          return (
                            <article key={i}>
                              {p && pics[k + "-" + p] && (
                                <img
                                  loading="lazy"
                                  className="tilePhoto"
                                  src={pics[k + "-" + p].src}
                                  alt=""
                                />
                              )}
                              {k === "services" ? (
                                <Icon size={34} />
                              ) : (
                                <b>{String(i + 1).padStart(2, "0")} /</b>
                              )}
                              <h3>{a}</h3>
                              <p>{excerpt || b}</p>
                              {Object.hasOwn(collections, k) && p && (
                                <a
                                  className="more"
                                  href={"/" + collections[k] + p + "/"}
                                >
                                  Read more ↗
                                </a>
                              )}
                              {k === "pricing" && (
                                <a className="cta" href="/contact-us/">
                                  {p} ↗
                                </a>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              ),
          )}

        {route.key === "contact" ? (
          <section id="contact">
            <div className="container">
              <div className="row gy-5 gx-4">
                <div className="col-lg-6">
                  <small>Free consultation</small>
                  <h2>{s.contactHeading}</h2>
                  <p>{s.contactIntro}</p>
                  <a href={"mailto:" + s.email}>{s.email}</a>
                  <p>
                    {s.phone}
                    <br />
                    {s.location}
                  </p>
                </div>
                <div className="col-lg-6">
                  {q.sent ? (
                    <h3 role="status">Thank you. We received your enquiry.</h3>
                  ) : (
                    <form action={contact}>
                      {q.invalid && <p>Please check all fields.</p>}
                      <label>
                        Your name
                        <input required name="name" maxLength={100} />
                      </label>
                      <label>
                        Email address
                        <input
                          type="email"
                          name="email"
                          required
                          maxLength={254}
                        />
                      </label>
                      <input type="hidden" name="fax" />
                      <label>
                        Project details
                        <textarea name="message" required maxLength={3000} />
                      </label>
                      <button className="cta">Send enquiry ↗</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section id="contact">
            <div className="container">
              <small>Contact Us</small>
              <h2>{s.contact}</h2>
              <a className="cta" href="/contact-us/">
                {route.key === "bootcamp"
                  ? "Enquire about a cohort"
                  : "Book a consultation"}{" "}
                ↗
              </a>
            </div>
          </section>
        )}
      </main>
      <footer>
        <div className="container py-5">
          <div className="row g-4">
            <div className="col-lg-4">
              {logo}
              <p className="mt-3">
                {s.location}
                <br />
                {s.phone}
                <br />
                {s.email}
              </p>
            </div>
            <div className="col-6 col-lg-3 foot">
              {["about", "team", "pricing", "work", "insights", "contact"].map(
                (k) => {
                  const r = main(k);
                  return (
                    r &&
                    link({
                      ...r,
                      title:
                        { work: "Case Studies", pricing: "Pricing" }[k] ||
                        r.title,
                      url: k === "insights" ? "/blog/" : r.url,
                    })
                  );
                },
              )}
            </div>
            <div className="col-6 col-lg-5 foot">
              {routes.filter((r) => r.entry).map(link)}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
