import { DM_Serif_Display, Newsreader, Karla } from "next/font/google";

export const title = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const book = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

export const label = Karla({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
