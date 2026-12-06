// Primary navigation, shared by the desktop nav, mobile menu and footer.
// `key` points into the "Nav" messages namespace.
export const primaryNav = [
  { href: "/how-it-works", key: "howItWorks" },
  { href: "/what-we-buy", key: "whatWeBuy" },
  { href: "/about", key: "about" },
  { href: "/faq", key: "faq" },
] as const;

export const legalNav = [
  { href: "/privacy", key: "privacy" },
  { href: "/imprint", key: "imprint" },
] as const;
