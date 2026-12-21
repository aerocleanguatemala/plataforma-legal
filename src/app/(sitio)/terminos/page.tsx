import type { Metadata } from "next";
import { LegalDocPage } from "@/components/legal-doc";
import { LEGAL_DRAFT, TERMINOS } from "@/lib/legal/documentos";

export const metadata: Metadata = { title: "Términos y condiciones", robots: LEGAL_DRAFT ? { index: false } : undefined };

export default function Page() {
  return <LegalDocPage doc={TERMINOS} other={{ href: "/privacidad", label: "Política de privacidad" }} />;
}
