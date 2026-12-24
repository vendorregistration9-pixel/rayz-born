import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getUser } from "@/lib/auth";
import { imageType, MAX_MB, UPLOAD_DIR } from "@/lib/uploads";

export async function POST(req: Request) {
  const user = await getUser();
  if (user?.role !== "ADMIN") return Response.json({ error: "Log in as an admin to upload." }, { status: 403 });
  const limit = MAX_MB * 1024 * 1024;
  if (Number(req.headers.get("content-length") ?? 0) > limit + 10_000) return Response.json({ error: `Use an image under ${MAX_MB} MB.` }, { status: 413 });
  const file = await req.formData().then((f) => f.get("file")).catch(() => null);
  if (!(file instanceof File)) return Response.json({ error: "Choose an image." }, { status: 400 });
  if (file.size > limit) return Response.json({ error: `Use an image under ${MAX_MB} MB.` }, { status: 413 });
  const buf = Buffer.from(await file.arrayBuffer());
  const type = imageType(buf);
  if (!type) return Response.json({ error: "Use a JPG, PNG, WebP or GIF image." }, { status: 415 });
  const name = `${randomUUID()}.${type}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), buf);
  return Response.json({ url: `/uploads/${name}` });
}
