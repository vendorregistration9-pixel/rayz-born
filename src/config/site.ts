// ---------------------------------------------------------------
// DEFAULT SETTINGS
// These are the starting values. An admin can change every one of
// them at /admin/settings without touching code.
// ---------------------------------------------------------------
export const defaultSettings = {
  brandName: "Rayz Born",
  tagline: "Born to Create",
  established: "2017",
  colorPrimary: "#2A3142",
  colorAccent: "#9FDCD8",
  announcement: "Bags made in Bengaluru since 2017. Logo printing and bulk orders available.",
  metaDescription: "Laptop bags, school bags, backpacks, trolley bags and duffles from Rayz Born, Bengaluru.",
  // Phone and address are from rayzbornbags.com. Email and hours are not shown there, so they stay hidden until filled in.
  email: "",
  phone: "07949307716",
  address: "2nd Floor, No. 13, 1st Main Road, KHB Main Road, near RK Palace, Kanakanagar, R T Nagar Post, Bengaluru 560032, Karnataka",
  hours: "",
  instagram: "",
  facebook: "",
  whatsapp: "",
  shippingFee: "79",
  freeShippingAbove: "999",
  lowStockAt: "5",
};

export type Settings = typeof defaultSettings;

// Product photos may be loaded from this server as well as from this site
export const PHOTO_SERVER = "https://5.imimg.com/";

// Fixed options used in code
export const PRODUCTS_PER_PAGE = 12;
export const ADMIN_ROWS_PER_PAGE = 15;
export const MAX_COMPARE = 4;
export const MAX_QTY = 10;
export const NEW_FOR_DAYS = 14;
export const DELIVERY_DAYS = 7; // estimate shown on orders

// Demo only: show the password reset link on screen. Always off on a hosted site,
// because anyone could use it to take over a customer account.
export const SHOW_DEMO_RESET_LINK = process.env.HOSTED !== "true";

export const ORDER_STEPS = ["Placed", "Packed", "Shipped", "Delivered"] as const;

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];
