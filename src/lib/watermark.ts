import "server-only";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

/**
 * Agrega una marca de agua diagonal y discreta a cada página de un PDF
 * (p. ej. "Copia para María López · LegalFix"). Si el PDF no se puede leer, devuelve null.
 */
export async function watermarkPdf(buf: Buffer, text: string): Promise<Buffer | null> {
  try {
    const pdf = await PDFDocument.load(buf, { ignoreEncryption: false });
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    // Helvetica estándar no trae todos los caracteres: se quitan los que no puede dibujar.
    const safe = text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "");
    for (const page of pdf.getPages()) {
      const { width, height } = page.getSize();
      const size = Math.max(18, Math.min(42, (Math.hypot(width, height) * 0.8) / Math.max(safe.length, 1) / 0.55));
      const w = font.widthOfTextAtSize(safe, size);
      const angle = Math.atan2(height, width);
      page.drawText(safe, {
        x: width / 2 - (Math.cos(angle) * w) / 2,
        y: height / 2 - (Math.sin(angle) * w) / 2,
        size,
        font,
        color: rgb(0.55, 0.55, 0.55),
        opacity: 0.22,
        rotate: degrees((angle * 180) / Math.PI),
      });
      page.drawText(safe, { x: 24, y: 14, size: 8, font, color: rgb(0.45, 0.45, 0.45), opacity: 0.8 });
    }
    return Buffer.from(await pdf.save());
  } catch {
    return null;
  }
}
