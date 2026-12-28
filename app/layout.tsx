import type { Metadata, Viewport } from "next";
import { Jersey_10, Onest } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/site-header";
import "./globals.css";

const pixel = Jersey_10({ weight: "400", subsets: ["latin"], variable: "--font-pixel" });
const texto = Onest({ subsets: ["latin"], variable: "--font-texto" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Oscar David Morelos | Desarrollador frontend y fullstack";
const description =
  "Desarrollo mundos virtuales y creo experiencias reales. Soy desarrollador frontend en Grupo Salinas y trabajo con React, Next.js, TypeScript, Angular, Python e IA.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "es_MX" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#17040c" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es-MX" className={`${pixel.variable} ${texto.variable}`}>
      <body>
        <a href="#contenido" className="btn btn-gold sr-only z-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:px-5">
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
      </body>
    </html>
  );
}
