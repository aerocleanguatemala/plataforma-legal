import { expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { downloadResponse } from "@/lib/download";
it("descarga completa", async () => {
  const b = Buffer.alloc(9_000_001, 7); b[9_000_000] = 9;
  const r = downloadResponse({ mimeType: "application/pdf", fileName: "a.pdf" } as never, b);
  expect(Buffer.from(await r.arrayBuffer()).equals(b)).toBe(true);
});
