export type Result = { ok: boolean; message?: string; errors?: Record<string, string>; redirect?: string; demoLink?: string };

export const fail = (message: string, errors?: Record<string, string>): Result => ({ ok: false, message, errors });
export const done = (message?: string, redirect?: string): Result => ({ ok: true, message, redirect });

/** Small helper that reads a form and collects a clear message for each wrong field */
export class Form {
  errors: Record<string, string> = {};
  constructor(private fd: FormData) {}

  raw(k: string) {
    const v = this.fd.get(k);
    return typeof v === "string" ? v.trim() : "";
  }
  text(k: string, label: string, { min = 1, max = 200, optional = false } = {}) {
    const v = this.raw(k);
    if (!v && optional) return "";
    if (!v) this.errors[k] = `Enter ${label}.`;
    else if (v.length < min) this.errors[k] = `Use at least ${min} characters.`;
    else if (v.length > max) this.errors[k] = `Use ${max} characters or fewer.`;
    return v;
  }
  email(k = "email") {
    const v = this.raw(k).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.length > 200) this.errors[k] = "Enter a valid email, like name@example.com.";
    return v;
  }
  phone(k = "phone", optional = false) {
    const v = this.raw(k).replace(/[\s-]/g, "").replace(/^(\+91|0)(?=\d{10}$)/, "");
    if (!v && optional) return "";
    if (!/^[6-9]\d{9}$/.test(v)) this.errors[k] = "Enter a 10-digit Indian mobile number.";
    return v;
  }
  password(k = "password") {
    const v = this.fd.get(k);
    const s = typeof v === "string" ? v : "";
    if (s.length < 8 || !/[a-zA-Z]/.test(s) || !/\d/.test(s)) this.errors[k] = "Use at least 8 characters with a letter and a number.";
    else if (Buffer.byteLength(s) > 72) this.errors[k] = "Use a shorter password (72 characters or fewer).";
    return s;
  }
  int(k: string, label: string, { min = 0, max = 10_000_000 } = {}) {
    const v = this.raw(k);
    const n = Number(v);
    if (v === "" || !Number.isInteger(n) || n < min || n > max) {
      this.errors[k] = `Enter ${label} as a whole number from ${min} to ${max.toLocaleString("en-IN")}.`;
      return 0;
    }
    return n;
  }
  optionalInt(k: string, label: string, opts?: { min?: number; max?: number }) {
    return this.raw(k) === "" ? null : this.int(k, label, opts);
  }
  oneOf<T extends string>(k: string, list: readonly T[], label: string): T {
    const v = this.raw(k) as T;
    if (!list.includes(v)) this.errors[k] = `Choose ${label}.`;
    return v;
  }
  /** Date from a datetime-local or date input, read as Indian time */
  date(k: string) {
    const v = this.raw(k);
    if (!v) return null;
    const d = new Date((v.length === 10 ? `${v}T23:59` : v) + ":00+05:30");
    if (isNaN(+d)) this.errors[k] = "Enter a valid date.";
    return d;
  }
  bool(k: string) {
    return this.fd.get(k) === "on";
  }
  get bad() {
    return Object.keys(this.errors).length > 0;
  }
  fail(): Result {
    return fail("Check the highlighted fields.", this.errors);
  }
}

/** yyyy-MM-ddTHH:mm in Indian time, for datetime-local inputs */
export const toLocalInput = (d: Date | null) => (d ? new Date(+d + 5.5 * 36e5).toISOString().slice(0, 16) : "");
