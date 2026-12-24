// Creates the database and fills it with the Rayz Born catalogue (see products.ts).
//   npm run setup      first time (does nothing if data already exists)
//   npm run db:reset   delete everything and start again
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import { slugify } from "../src/lib/format";
import { catalogue, STARTING_STOCK } from "./products";

const url = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

async function main() {
  const file = url.startsWith("file:") ? url.slice(5) : null;
  if (process.argv.includes("--reset") && file) for (const f of ["", "-wal", "-shm", "-journal"]) if (existsSync(file + f)) rmSync(file + f);

  const raw = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  const has = await raw.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='User'");
  if (!has.rows.length) await raw.executeMultiple(readFileSync("prisma/init.sql", "utf8"));
  if (file) await raw.execute("PRAGMA journal_mode=WAL");
  raw.close();

  if (await db.user.count()) {
    console.log("Database already has data. Run \"npm run db:reset\" to start again.");
    return;
  }

  // On a hosted site the admin login comes from private settings. The known test logins are used only on your own computer.
  const hosted = process.env.HOSTED === "true";
  const adminEmail = (hosted && process.env.ADMIN_EMAIL) || "admin@rayzborn.demo";
  const adminPassword = hosted ? process.env.ADMIN_PASSWORD : "Admin@123";
  if (!adminPassword || (hosted && adminPassword.length < 12)) throw new Error("Set ADMIN_PASSWORD (12 characters or more) before starting the hosted site.");
  await db.user.create({ data: { name: "Admin", email: adminEmail.toLowerCase(), passwordHash: await bcrypt.hash(adminPassword, 10), role: "ADMIN" } });
  if (!hosted) await db.user.create({ data: { name: "Demo User", email: "user@rayzborn.demo", passwordHash: await bcrypt.hash("User@123", 10) } });

  const image: Record<string, string> = {};
  let n = 0;
  for (const [sort, c] of catalogue.entries()) {
    const cat = await db.category.create({ data: { name: c.name, description: c.description, slug: slugify(c.name), image: c.products[0].images[0], sort } });
    for (const [i, p] of c.products.entries()) {
      image[p.name] = p.images[0];
      await db.product.create({
        data: {
          name: p.name, slug: slugify(p.name), description: p.description, details: p.details, categoryId: cat.id,
          mrp: p.price, discount: 0, price: p.price, images: JSON.stringify(p.images),
          createdAt: new Date(Date.now() - (i * 10 + sort + 1) * 6e4), // mixes the categories on the home page
          variants: { create: { name: "Standard", stock: STARTING_STOCK } },
        },
      });
      n++;
    }
  }
  const pic = (name: string) => {
    if (!image[name]) throw new Error(`No product called ${name}`);
    return image[name];
  };

  await db.banner.createMany({
    data: [
      { title: "Laptop bags made for the daily commute", subtitle: "Padded, water-resistant and ready for work.", buttonText: "Shop laptop bags", link: "/shop?category=laptop-bags", image: pic("Anti Theft Laptop Backpack"), theme: "aqua", sort: 0 },
      { title: "School bags that can take a full timetable", subtitle: "Backpacks and trolley bags for every class.", buttonText: "Shop school bags", link: "/shop?category=school-bags", image: pic("Nylon Printed School Bag"), theme: "light", sort: 1 },
      { title: "Pack once and go", subtitle: "Duffles and trolley bags for work trips and weekends.", buttonText: "Shop travel bags", link: "/shop?category=travel-and-trolley-bags", image: pic("Travel Duffle Bag (Red)"), theme: "navy", sort: 2 },
    ],
  });
  await db.homeSection.createMany({
    data: [
      { key: "categories", title: "Shop by category", sort: 0 },
      { key: "tools", title: "See your logo on a bag", subtitle: "Add your logo, place it on a real bag, and ask for a price.", sort: 1 },
      { key: "new", title: "New arrivals", buttonText: "See all products", link: "/shop", sort: 2 },
      // Off until there is a real offer. Turn it on in Admin > Homepage.
      { key: "offer", title: "Offer heading", subtitle: "Describe the offer here.", buttonText: "Shop the offer", link: "/shop?sale=1", enabled: false, sort: 3 },
      { key: "sale", title: "On sale now", buttonText: "See all offers", link: "/shop?sale=1", sort: 4 },
      { key: "story", title: "Making bags in Bengaluru since 2017", subtitle: "Rayz Born is the brand of Rayzborn Industries, a manufacturer and wholesaler in Bengaluru. We make laptop bags, school bags, trolley backpacks, duffles and more, and we can add your logo to many of them.", buttonText: "Read our story", link: "/about", image: pic("Laptop Backpack with Trolley"), sort: 5 },
    ],
  });
  console.log(`Done. ${n} products added.`);
  if (!hosted) console.log("Test logins:\n  Admin  admin@rayzborn.demo  Admin@123\n  User   user@rayzborn.demo   User@123");
}

main().then(() => db.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
