import { Fraunces, DM_Sans } from "next/font/google";

export const serif = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
});

export const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});
