import { BRAND } from "@/lib/brand";
import type { Metadata } from "next";
import { Jost, Marcellus } from "next/font/google";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-jost" });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-marcellus" });

export const metadata: Metadata = {
  title: { default: `${BRAND} · Servicios legales en línea`, template: `%s · ${BRAND}` },
  description:
    "Cotiza y solicita servicios legales para tu empresa en Guatemala. Precios claros, abogados reales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-GT" className={`${jost.variable} ${marcellus.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
