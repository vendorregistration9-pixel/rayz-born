export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export const date = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export const dateTime = (d: Date) =>
  d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Selling price after the discount, in whole rupees */
export const salePrice = (mrp: number, discount: number) => Math.round((mrp * (100 - discount)) / 100);

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";

export function parseImages(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Only allow links inside this site, so a login link can never send people elsewhere */
export const safePath = (p: unknown, fallback = "/account") =>
  typeof p === "string" && /^\/(?![\/\\])[^\s\\]*$/.test(p) ? p : fallback;

/** Links typed by an admin: a page on this site, or a full https address */
export const safeLink = (p: string) => (/^https:\/\/\S+$/.test(p) ? p : safePath(p, "/shop"));
