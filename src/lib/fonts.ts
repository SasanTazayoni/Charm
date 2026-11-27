import { Cormorant_Garamond, Montserrat } from "next/font/google";

const cormorant = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
});

export const fontClassNames = `${cormorant.variable} ${montserrat.variable}`;
