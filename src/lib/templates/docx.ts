import "server-only";
import { AlignmentType, Document, Footer, Header, Packer, PageNumber, Paragraph, TextRun } from "docx";
import type { Block } from "./engine";

const FONT = "Times New Roman";

/**
 * Arma el .docx editable. Formato base: carta, Times New Roman 12, justificado, interlineado 1.5.
 * Si la plantilla no está validada, cada página lleva "BORRADOR – plantilla no validada".
 */
export async function buildDocx(blocks: Block[], opts: { draft: boolean; title: string }): Promise<Buffer> {
  const paragraphs = blocks.map((b) => {
    const size = b.kind === "h1" ? 28 : b.kind === "h2" ? 24 : 24;
    return new Paragraph({
      alignment: b.kind === "h1" ? AlignmentType.CENTER : b.lines ? AlignmentType.LEFT : AlignmentType.JUSTIFIED,
      spacing: { after: b.lines === "line" ? 0 : 200, line: b.lines ? 276 : 360 },
      children: b.runs.map((r) => new TextRun({ text: r.text, bold: r.bold || b.kind !== "p", font: FONT, size })),
    });
  });

  const doc = new Document({
    creator: "Plataforma legal",
    title: opts.title,
    sections: [
      {
        properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1700, right: 1440 } } },
        headers: opts.draft
          ? {
              default: new Header({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [new TextRun({ text: "BORRADOR – plantilla no validada", bold: true, color: "B91C1C", font: FONT, size: 20 })],
                  }),
                ],
              }),
            }
          : undefined,
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: "666666" })],
              }),
            ],
          }),
        },
        children: paragraphs,
      },
    ],
  });
  return Packer.toBuffer(doc);
}
