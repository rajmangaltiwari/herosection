import { Playfair_Display, Inter } from "next/font/google";

export const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

export const ui = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});
