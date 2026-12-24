# Rayz Born online shop

An online shop with a customer side and an admin panel.
Built with Next.js, TypeScript, Tailwind CSS, Prisma and SQLite. It runs on your computer with no outside keys.

## Test logins

| Role  | Email                 | Password    |
| ----- | --------------------- | ----------- |
| Admin | admin@rayzborn.demo   | Admin@123   |
| User  | user@rayzborn.demo    | User@123    |

There are no coupons, offers, orders or reviews at the start. Add coupons in Admin > Coupons.

## Products

The products were read from https://www.rayzbornbags.com/ on 23 December 2026. They are listed in `prisma/products.ts`.

- Photos load from the brand's photo server (5.imimg.com), so the computer must be online to see them.
- Stock is not shown on that site. Every product starts at 100. Set the real numbers in Admin > Products.
- That site sells wholesale, with a minimum order of 100 pieces for most products. This shop sells single pieces at the same price. Check the prices before launch.

## Set up

You need Node.js 20.19 or newer (https://nodejs.org, choose the LTS version).

1. Unzip the project and open a terminal in the `rayz-born` folder.
2. Install the packages: `npm install`
3. Create the database and add the products: `npm run setup`
4. Start the site: `npm run dev`
5. Open http://localhost:3000 for the shop and http://localhost:3000/admin for the admin panel.

For a faster, production-style run: `npm run build` and then `npm start`.

To wipe everything and start with the original products, stop the site and run `npm run db:reset`.
This deletes all orders, users and changes.

## Where to change things

| What                                             | Where                                             |
| ------------------------------------------------ | ------------------------------------------------- |
| Colours, top bar, contact details, delivery fee  | Admin panel > Settings                            |
| Slider, countdown offer, homepage sections       | Admin panel > Homepage                            |
| Products, prices, stock, categories, coupons     | Admin panel                                       |
| About, Privacy, Terms, Returns text              | `src/config/content.ts`                           |
| Default settings, products per page, page limits | `src/config/site.ts`                              |
| Logo                                             | `public/logo.png` (all pages), `src/app/icon.png` (browser tab) |
| Fonts, buttons, spacing                          | `src/app/globals.css`                             |
| Starting products                                | `prisma/products.ts`                              |

## Folders

- `src/app/(shop)` customer pages
- `src/app/admin` admin pages
- `src/app/actions` everything that saves data (cart, orders, login, admin)
- `src/components` shared parts of the screen
- `src/lib` login, cart totals, database helpers
- `prisma` database design and demo data
- `storage/uploads` images uploaded by the admin

## Good to know

- Online payment is a practice page. Connect a real gateway in `demoPayment` in `src/app/actions/shop.ts`.
- No emails are sent. The password reset link is shown on screen for customer accounts only.
  It is never shown for admin accounts, because anyone could then take over the admin panel.
- An online order must be paid before it can be packed. Cancelling an order puts the stock back.
- If you change `prisma/schema.prisma`, make the same change in `prisma/init.sql`,
  then run `npm run db:generate` and `npm run db:reset`.

## Free hosting on Render

`render.yaml` holds all the settings. In Render, choose New > Blueprint and pick the GitHub repository.

- The admin email is admin@rayzborn.demo. The password is made by Render: open the service > Environment > ADMIN_PASSWORD.
- The free plan sleeps after a quiet period, so the first visit can take about a minute.
- The free plan has no permanent disk. Orders, accounts, admin changes and uploaded images are lost when the site restarts or sleeps. To keep the data, create a hosted libSQL database (for example Turso) and set `DATABASE_URL` and `DATABASE_AUTH_TOKEN` in Render.

## Before going live

1. Change the demo passwords or delete the demo accounts. They are written in this file.
2. Set `SHOW_DEMO_RESET_LINK` to `false` in `src/config/site.ts` and connect an email service.
   While it is `true`, anyone who knows a customer's email can reset that customer's password.
3. Connect a real payment gateway.
4. Set real stock, retail prices, email and opening hours. Save your own copies of the photos.
5. Have the Privacy, Terms and Returns pages checked. They are sample text.
6. Use https and set `COOKIE_SECURE=true` on the server.
7. Host on a server with a permanent disk, because SQLite and uploaded images are files.
   For hosts without one (such as Vercel), move to a hosted database and image storage first.
