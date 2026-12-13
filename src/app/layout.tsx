import { BRAND } from "@/lib/brand";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${BRAND} · Servicios legales en línea`, template: `%s · ${BRAND}` },
  description:
    "Cotiza y solicita servicios legales para tu empresa en Guatemala. Precios claros, abogados reales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-GT" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
