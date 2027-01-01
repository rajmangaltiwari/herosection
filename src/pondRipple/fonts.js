import { Cormorant_Garamond, Figtree } from "next/font/google";

export const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

export const sans = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
