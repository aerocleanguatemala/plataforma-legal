import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Almacenamiento de documentos. En desarrollo, disco local fuera de /public.
 * En producción se reemplaza por un bucket privado (S3 compatible) con cifrado en reposo,
 * manteniendo esta misma interfaz.
 */
const ROOT = path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.STORAGE_DIR ?? "storage");

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const TYPES: { mime: string; ext: string; magic: (b: Buffer) => boolean }[] = [
  { mime: "application/pdf", ext: "pdf", magic: (b) => b.subarray(0, 5).toString() === "%PDF-" },
  { mime: "image/png", ext: "png", magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/jpeg", ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ext: "docx",
    magic: (b) => b[0] === 0x50 && b[1] === 0x4b,
  },
];

/** Detecta el tipo por el contenido (no por el nombre que manda el navegador). */
export function detectType(buf: Buffer, fileName: string) {
  const ext = fileName.toLowerCase().split(".").pop();
  const t = TYPES.find((t) => t.magic(buf) && (t.ext !== "docx" || ext === "docx"));
  return t ?? null;
}

export async function putFile(buf: Buffer) {
  const key = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}`;
  const full = path.join(/* turbopackIgnore: true */ ROOT, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buf, { mode: 0o600 });
  return { key, sha256: createHash("sha256").update(buf).digest("hex") };
}

export async function getFile(key: string) {
  const full = path.join(/* turbopackIgnore: true */ ROOT, key);
  if (!full.startsWith(ROOT + path.sep)) throw new Error("Ruta inválida");
  return readFile(full);
}

/** Nombre seguro para mostrar y descargar. */
export function cleanFileName(name: string) {
  return name.replace(/[^\p{L}\p{N}._ ()-]/gu, "_").slice(0, 120) || "documento";
}
