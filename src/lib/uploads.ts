import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
export const MAX_MB = 5;
export const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

/** Looks at the file itself, not its name, to decide if it is a real image */
export function imageType(b: Buffer): string | null {
  if (b.length > 12) {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
    if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
    if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
    if (b.toString("latin1", 0, 4) === "GIF8") return "gif";
  }
  return null;
}
