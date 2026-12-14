import {photos} from "../photos";
import Gallery from "./gallery";
import { pages } from "../routes";
import { authorized, login, logout, manage } from "../actions";
import { db, content } from "../db";
import Editor from "./editor";
export default async function Admin({ searchParams }) {
  const q = await searchParams;
  const brand=photos(content()).logo;
  const mark=<a className="adminBrand" href="/"><img className="brandImage" src={brand.src} alt={content().site.brand}/></a>;
  if (!(await authorized()))
    return (
      <main className="container signIn" style={{maxWidth:480}}>{mark}
        <h2>Admin sign in</h2>
        {q.error && <p>Check your password and server configuration.</p>}
        <form action={login}>
          <label>
            Password
            <input type="password" name="password" required />
          </label>
          <button className="cta">Sign in →</button>
        </form>
      </main>
    );
  const data = content(),
    tabs = ["images", ...Object.keys(data), "inbox"],
    tab = tabs.includes(q.tab) ? q.tab : "site";
  const count = db()
    .prepare("SELECT count(*) n FROM inbox WHERE done=0")
    .get().n;
  return (
    <main className="container py-5 dashboard">{mark}
      <div className="d-flex justify-content-between">
        <a href="/" target="_blank">
          View website ↗
        </a>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </div>
      <div className="row mt-4">
        <aside className="col-md-3">
          {tabs.map((t) => (
            <a
              key={pages[t]?.[0] || t}
              className={
                "d-inline-block d-md-block p-2 text-capitalize " +
                (tab === t ? "bg-dark text-white" : "")
              }
              href={"?tab=" + t}
            >
              {pages[t]?.[0] || t}
              {t === "inbox" ? " (" + count + ")" : ""}
            </a>
          ))}
        </aside>
        <div className="col-md-8">
          <h2 className="text-capitalize">{pages[tab]?.[0] || tab}</h2>
          {pages[tab] && (
            <a href={"/" + pages[tab][1] + "/"} target="_blank">
              View page ↗
            </a>
          )}
          {tab === "site" && <p>Home and Contact Us settings</p>}
          {q.conflict && (
            <p role="alert">
              URL already used or invalid. Change the URL and save again.
            </p>
          )}
          {q.saved && <p role="status">Changes published.</p>}
          {tab==="images"? <Gallery data={data} query={q}/>:tab === "inbox" ? (
            <>
              {!count && <p>No open enquiries.</p>}
              {db()
                .prepare("SELECT * FROM inbox ORDER BY done,id DESC")
                .all()
                .map((m) => (
                  <article key={m.id}>
                    <strong>{m.name}</strong> · {m.created} UTC ·{" "}
                    {m.done ? "Resolved" : "Open"}
                    <br />
                    <a href={"mailto:" + m.email}>{m.email}</a>
                    <p>{m.message}</p>
                    <form action={manage}>
                      <input type="hidden" name="id" value={m.id} />
                      <button>{m.done ? "Reopen" : "Resolve"}</button>{" "}
                      <details>
                        <summary>Delete</summary>
                        <button name="action" value="delete">
                          Confirm permanent deletion
                        </button>
                      </details>
                    </form>
                  </article>
                ))}
            </>
          ) : (
            <Editor key={tab} tab={tab} data={data[tab]} />
          )}
        </div>
      </div>
    </main>
  );
}
