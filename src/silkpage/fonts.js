import { Bodoni_Moda, Jost } from "next/font/google";

export const serif = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

export const sans = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});
