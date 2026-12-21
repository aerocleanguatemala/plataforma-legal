import type { Metadata } from "next";
import { LegalDocPage } from "@/components/legal-doc";
import { LEGAL_DRAFT, PRIVACIDAD } from "@/lib/legal/documentos";

export const metadata: Metadata = { title: "Política de privacidad", robots: LEGAL_DRAFT ? { index: false } : undefined };

export default function Page() {
  return <LegalDocPage doc={PRIVACIDAD} other={{ href: "/terminos", label: "Términos y condiciones", article: "los" }} />;
}
