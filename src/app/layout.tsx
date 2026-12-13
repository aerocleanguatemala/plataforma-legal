import { BRAND } from "@/lib/brand";
import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: { default: `${BRAND} · Servicios legales en línea`, template: `%s · ${BRAND}` },
  description:
    "Cotiza y solicita servicios legales para tu empresa en Guatemala. Precios claros, abogados reales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-GT" className={`${jost.variable} h-full antialiased`}>
      <body className="tx-marmol min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
