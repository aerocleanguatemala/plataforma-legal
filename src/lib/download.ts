import "server-only";
import type { documents } from "@/db";

const CHUNK = 256 * 1024;

export function downloadResponse(doc: typeof documents.$inferSelect, buf: Buffer) {
  // Se envía por partes: Vercel rechaza respuestas de más de 4.5 MB que no vayan en streaming.
  let sent = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (sent >= buf.length) return controller.close();
      controller.enqueue(new Uint8Array(buf.subarray(sent, sent + CHUNK)));
      sent += CHUNK;
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Length": String(buf.length),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(doc.fileName).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
