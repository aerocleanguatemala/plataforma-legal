import { describe, expect, it } from "vitest";
import { costsFor } from "./costos-oficiales";
import { precioDe } from "./precios";
import { SERVICIOS_COTIZAR } from "./servicios-cotizar";

describe("servicios que se ofrecen con Cotizar", () => {
  it.each(SERVICIOS_COTIZAR)("%s no publica montos ni costos sin validar", (slug) => {
    expect(precioDe(slug)).toEqual({ cotizar: true });
    expect(costsFor(slug)?.lineas).toEqual([]);
  });
});
