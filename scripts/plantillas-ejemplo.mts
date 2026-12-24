/**
 * Carga plantillas de EJEMPLO en estado "borrador" para probar la generación de documentos.
 * El texto es ilustrativo y no está validado: la firma debe revisarlo y reescribirlo antes de usarlo con clientes.
 * No sobrescribe una plantilla que ya exista con el mismo identificador.
 * Uso: npm run plantillas-ejemplo
 */
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/db/schema";

config({ path: ".env.local" });
const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const EJEMPLOS = [
  {
    slug: "carta-requerimiento-pago",
    name: "Carta de requerimiento de pago (ejemplo)",
    description: "Cobro extrajudicial. Texto de ejemplo, pendiente de revisión de la firma.",
    body: `# CARTA DE REQUERIMIENTO DE PAGO

Guatemala, {{fecha_hoy_letras}}.

Señores
**{{contraparte}}**
Presente.

Estimados señores:

Por este medio, en representación de **{{cliente_empresa}}**{{#si cliente_nit}}, con número de identificación tributaria {{cliente_nit}}{{/si}}, nos dirigimos a ustedes para requerirles el pago de la cantidad de **{{monto_letras}} ({{monto}})**, correspondiente a {{concepto_deuda}}.

Les solicitamos efectuar el pago dentro del plazo de {{plazo_dias}} días contados a partir de la recepción de esta carta. De lo contrario, nuestro cliente se reserva el derecho de ejercer las acciones que correspondan.

Para coordinar el pago o cualquier consulta, pueden comunicarse con el suscrito.

Atentamente,

{{abogado_nombre}}

Referencia: {{referencia}}`,
  },
];

for (const t of EJEMPLOS) {
  const res = await db.insert(schema.documentTemplates).values({ ...t, status: "borrador", updatedBy: "sistema:ejemplo" }).onConflictDoNothing().returning({ id: schema.documentTemplates.id });
  console.log(res.length ? `Creada: ${t.name}` : `Ya existía: ${t.slug}`);
}
await sql.end();
