import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// latin-ext is required. It is the file that holds the Naira sign
const familjen = Familjen_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-familjen",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Aptivance", template: "%s | Aptivance" },
};

export const viewport: Viewport = { themeColor: "white" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={familjen.variable}>
      <body>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
