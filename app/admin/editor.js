"use client";
import { collections } from "../routes";
import { useState } from "react";
import { save } from "../actions";
export default function Editor({ tab, data }) {
  const [items, set] = useState(
    tab === "site" ? [] : data[2].map((a, i) => ({ a, id: i })),
  );
  const field = (name, value, label = name, long = false, required = true) => (
    <label key={name}>
      {label}
      {long ? (
        <textarea
          name={name}
          defaultValue={value}
          required={required}
          maxLength={30000}
        />
      ) : (
        <input
          name={name}
          defaultValue={value}
          required={required}
          maxLength={300}
        />
      )}
    </label>
  );
  function move(i, j) {
    const rows = [...items];
    rows.splice(j, 0, ...rows.splice(i, 1));
    set(rows);
  }
  return (
    <form action={save.bind(null, tab)}>
      {tab === "site" ? (
        Object.entries(data).map(([n, v]) =>
          field(
            n,
            v,
            n,
            ["intro", "contactIntro", "label"].includes(n),
            n !== "phone",
          ),
        )
      ) : (
        <>
          {field("label", data[0])}
          {field("heading", data[1])}
          <label>
            <input type="checkbox" name="hide" defaultChecked={data[3]} /> Hide
            section and associated pages
          </label>
          <input type="hidden" name="count" value={items.length} />
          {items.map(({ id, a }, i) => (
            <article key={id}>
              {field("t" + i, a[0], "Title")}
              {field("b" + i, a[1], "Description", true)}
              {Object.hasOwn(collections, tab) && (
                <>
                  <label>
                    Page URL (leave blank for a card only)
                    <span className="d-block">/{collections[tab]}</span>
                    <input
                      name={"p" + i}
                      defaultValue={a[2]}
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      maxLength={180}
                    />
                  </label>
                  {field(
                    "preview" + i,
                    a[4],
                    "Card excerpt (optional)",
                    true,
                    false,
                  )}
                  {field("d" + i, a[3], "Full page text", true, false)}
                </>
              )}
              {tab === "pricing" && field("p" + i, a[2], "Price")}
              <button
                type="button"
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                ↑
              </button>{" "}
              <button
                type="button"
                disabled={i === items.length - 1}
                onClick={() => move(i, i + 1)}
              >
                ↓
              </button>{" "}
              <button
                type="button"
                onClick={() => set(items.filter((x) => x.id !== id))}
              >
                Remove
              </button>
            </article>
          ))}
          <button
            type="button"
            disabled={items.length >= 100}
            onClick={() => set([...items, { id: Date.now(), a: ["", "", ""] }])}
          >
            + Add item
          </button>
        </>
      )}
      <button className="cta mt-4 d-block">Save & publish</button>
    </form>
  );
}
