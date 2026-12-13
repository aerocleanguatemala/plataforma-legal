import { BRAND } from "@/lib/brand";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const titulo = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-titulo" });
const cuerpo = Figtree({ subsets: ["latin"], variable: "--font-cuerpo" });

export const metadata: Metadata = {
  title: { default: `${BRAND} · Servicios legales en línea`, template: `%s · ${BRAND}` },
  description:
    "Cotiza y solicita servicios legales para tu empresa en Guatemala. Precios claros, abogados reales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-GT" className={`${titulo.variable} ${cuerpo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
