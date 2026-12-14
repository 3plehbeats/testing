"use server";
import { collections, pages } from "./routes";

import { cookies } from "next/headers";
import {
  scryptSync,
  createHmac,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { redirect } from "next/navigation";
import { db } from "./db";
import { defaults } from "./content";
const equal = (a, b) =>
  timingSafeEqual(
    ...[a, b].map((x) => createHash("sha256").update(x).digest()),
  );
function credential() {
  return process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH;
}
function matches(password) {
  if (process.env.ADMIN_PASSWORD)
    return equal(password, process.env.ADMIN_PASSWORD);
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH || "").split(":");
  return !!(
    salt &&
    hash &&
    equal(scryptSync(password, salt, 32).toString("hex"), hash)
  );
}
function sign(exp) {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(exp + "|" + credential())
    .digest("hex");
}
export async function authorized() {
  const [time, mac] = ((await cookies()).get("sit")?.value || "").split(".");
  return !!(
    process.env.SESSION_SECRET &&
    credential() &&
    Number(time) > Date.now() &&
    mac &&
    equal(mac, sign(time))
  );
}
export async function login(f) {
  const p = credential();
  if (
    !p ||
    !process.env.SESSION_SECRET ||
    !matches(String(f.get("password")))
  ) {
    await new Promise((r) => setTimeout(r, 900));
    redirect("/admin/?error=1");
  }
  const time = String(Date.now() + 28800000);
  (await cookies()).set("sit", time + "." + sign(time), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 28800,
  });
  redirect("/admin/");
}
export async function logout() {
  (await cookies()).delete("sit");
  redirect("/admin/");
}
export async function save(k, f) {
  if (!(await authorized()) || !Object.hasOwn(defaults, k))
    throw Error("Unauthorized");
  const get = (n) =>
    String(f.get(n) || "")
      .trim()
      .slice(0, 30000);
  const count = Math.min(100, Number(get("count")));
  const v =
    k === "site"
      ? Object.fromEntries(Object.keys(defaults.site).map((n) => [n, get(n)]))
      : [
          get("label"),
          get("heading"),
          Array.from({ length: count }, (_, i) => [
            get("t" + i),
            get("b" + i),
            get("p" + i),
            get("d" + i),
            get("preview" + i),
          ]).filter((a) => a[0]),
          !!get("hide"),
        ];
  if (Object.hasOwn(collections, k)) {
    const slugs = v[2].map((a) => a[2]).filter(Boolean);
    if (
      new Set(slugs).size !== slugs.length ||
      slugs.some(
        (x) =>
          !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x) ||
          (!collections[k] &&
            (x === "blog" ||
              x === "admin" ||
              Object.values(pages).some((p) => p[1] === x))),
      )
    )
      redirect("/admin/?tab=" + k + "&conflict=1");
  }
  db()
    .prepare("INSERT OR REPLACE INTO sections VALUES(?,?)")
    .run(k, JSON.stringify(v));
  redirect("/admin/?tab=" + k + "&saved=1");
}
export async function manage(f) {
  if (!(await authorized())) throw Error("Unauthorized");
  db()
    .prepare(
      f.get("action") === "delete"
        ? "DELETE FROM inbox WHERE id=?"
        : "UPDATE inbox SET done=1-done WHERE id=?",
    )
    .run(Number(f.get("id")));
  redirect("/admin/?tab=inbox");
}
export async function contact(f) {
  const [name, email, message] = ["name", "email", "message"].map((k) =>
    String(f.get(k) || "").trim(),
  );
  if (
    !name ||
    name.length > 100 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 254 ||
    !message ||
    message.length > 3000 ||
    f.get("fax")
  )
    redirect("/contact-us/?invalid=1#contact");
  db()
    .prepare("INSERT INTO inbox(name,email,message) VALUES(?,?,?)")
    .run(name, email, message);
  redirect("/contact-us/?sent=1#contact");
}

import sharp from "sharp";
import { photos } from "./photos";
import { content } from "./db";
export async function changePhoto(form) {
  if (!(await authorized())) throw Error("Unauthorized");
  const slot = String(form.get("slot"));
  if (!Object.hasOwn(photos(content()), slot)) throw Error("Unknown page");
  const url = "/admin/?tab=images&revision=" + Date.now();
  if (form.get("action") === "restore") {
    db().prepare("DELETE FROM photos WHERE slot=?").run(slot);
  } else {
    const file = form.get("photo");
    if (!file?.size || file.size > 5 * 1024 * 1024)
      redirect(url + "&invalid=1#" + slot);
    let bytes;
    try {
      const img = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 30000000,
      });
      if (!["jpeg", "png", "webp"].includes((await img.metadata()).format))
        throw Error();
      bytes =
        slot === "favicon"
          ? await img
              .rotate()
              .resize(64, 64, { fit: "contain", background: "#ffffff" })
              .webp({ lossless: true })
              .toBuffer()
          : await img
              .rotate()
              .resize({
                width: 1600,
                height: 1600,
                fit: "inside",
                withoutEnlargement: true,
              })
              .webp(slot === "logo" ? { lossless: true } : { quality: 84 })
              .toBuffer();
    } catch {
      redirect(url + "&invalid=1#" + slot);
    }
    db()
      .prepare("INSERT OR REPLACE INTO photos VALUES(?,?,?)")
      .run(slot, String(Date.now()), bytes);
  }
  redirect(url + "&saved=1#" + slot);
}
