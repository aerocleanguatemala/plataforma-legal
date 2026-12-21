import { getSearchIndex } from "@/lib/catalog";

/** Catálogo resumido para el buscador. Solo datos públicos; el navegador lo pide al abrir la búsqueda. */
export async function GET() {
  return Response.json(await getSearchIndex());
}
