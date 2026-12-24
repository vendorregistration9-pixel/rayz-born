import { readFile } from "node:fs/promises";
import path from "node:path";
import { TYPES, UPLOAD_DIR } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const m = /^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.exec(file);
  const data = m && (await readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, file)).catch(() => null));
  if (!m || !data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": TYPES[m[1]], "Cache-Control": "public, max-age=31536000, immutable" } });
}
