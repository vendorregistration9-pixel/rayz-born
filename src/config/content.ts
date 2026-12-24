// ---------------------------------------------------------------
// PAGE TEXT for About, Privacy, Terms and Returns.
// Edit the words here. Each section is a heading with paragraphs.
// The policy pages are sample text: have them checked before launch.
// ---------------------------------------------------------------
export type Page = { title: string; intro: string; sections: { heading: string; body: string[] }[] };

export const about: Page = {
  title: "Born to create, since 2017",
  intro:
    "Rayz Born is the brand of Rayzborn Industries, a manufacturer and wholesaler based in Bengaluru, Karnataka. The company was established in 2017 and is led by its CEO, Mohammed Sahid Alam.",
  sections: [
    {
      heading: "What we make",
      body: ["Laptop bags, school bags, backpacks, trolley bags, duffles, messenger bags, totes and lunch bags."],
    },
    {
      heading: "How we work",
      body: ["We design, develop and manufacture our own products. Each item is inspected before it is packed."],
    },
    {
      heading: "Your logo on our bags",
      body: ["Many of our bags can carry your logo, by printing or embroidery. Send us a bulk enquiry with the product, the quantity and your logo."],
    },
  ],
};

export const privacy: Page = {
  title: "Privacy policy",
  intro: "This page explains what we collect when you use this website and why.",
  sections: [
    { heading: "What we collect", body: ["Your name, email, phone number and delivery addresses when you create an account or place an order. We also keep your order history, reviews, wishlist and any enquiry you send us."] },
    { heading: "How we use it", body: ["To deliver your orders, answer your questions and keep your account working. We do not sell your information."] },
    { heading: "Passwords and payments", body: ["Your password is stored in hashed form, so nobody at Rayz Born can read it. This website does not store card numbers, UPI PINs or bank details."] },
    { heading: "Cookies", body: ["We use only the cookies needed to keep you logged in, remember your cart and remember the products you compare or viewed recently."] },
    { heading: "Your choices", body: ["You can edit your profile and addresses at any time from your account. To ask for a copy of your data or to have it deleted, write to us from the contact page."] },
  ],
};

export const terms: Page = {
  title: "Terms and conditions",
  intro: "By placing an order on this website you agree to the terms below.",
  sections: [
    { heading: "Orders", body: ["An order is confirmed once you see the order number. We may cancel an order if an item is unavailable or a price was shown in error. If that happens, any payment made is refunded."] },
    { heading: "Prices", body: ["All prices are in Indian rupees and include applicable taxes. Delivery charges, if any, are shown before you place the order."] },
    { heading: "Custom products", body: ["Custom products are made using the names, photos and messages you give us. Please check spellings before ordering, and send only content you have the right to use."] },
    { heading: "Accounts", body: ["Keep your password private. We may block an account that is used for fraud or abuse."] },
    { heading: "Coupons", body: ["One coupon can be used per order. Coupons may have a minimum order value, an expiry date or a usage limit."] },
  ],
};

export const returns: Page = {
  title: "Returns and refunds",
  intro: "If something is not right, tell us and we will help.",
  sections: [
    { heading: "Return window", body: ["You can ask for a return within 7 days of delivery. The item should be unused and in its original packaging."] },
    { heading: "Damaged or wrong items", body: ["Write to us within 48 hours of delivery with your order number and a photo. We will replace the item or refund you."] },
    { heading: "Custom products", body: ["Custom products cannot be returned unless they arrive damaged or different from what you ordered."] },
    { heading: "Cancelling an order", body: ["You can cancel an order yourself from your account until it is packed."] },
    { heading: "Refunds", body: ["Refunds go back to the original payment method. For Cash on Delivery orders we will ask for your bank or UPI details over the phone or email."] },
  ],
};
