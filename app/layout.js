import { Archivo, JetBrains_Mono, Source_Sans_3 } from "next/font/google";
import { COMPANY } from "@/lib/site";
import "./globals.css";

const heading = Archivo({ variable: "--font-heading", subsets: ["latin"] });
const body = Source_Sans_3({ variable: "--font-body", subsets: ["latin"] });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"] });

// Vercel sets this variable at build time. Locally, metadata URLs point at the dev server.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const title = `${COMPANY.name} | Heating and cooling in ${COMPANY.city}, ${COMPANY.region}`;

export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: COMPANY.description,
  // The business is fictional, so it should never show up in search results.
  robots: { index: false, follow: false },
  openGraph: {
    title,
    description: COMPANY.description,
    url: "/",
    siteName: COMPANY.name,
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${heading.variable} ${body.variable} ${code.variable}`}
    >
      <body className="font-sans text-lg leading-relaxed antialiased">{children}</body>
    </html>
  );
}
