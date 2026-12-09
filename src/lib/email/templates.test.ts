import { describe, expect, it } from "vitest";
import { compose, templates } from "./templates";

describe("avisos por correo", () => {
  it("escapa HTML en los textos", () => {
    const m = compose("Asunto", "Hola, <b>Ana</b>:", ['Texto con "comillas" & <script>']);
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.text).toContain("<script>"); // el texto plano no se escapa
  });
  it("las novedades no llevan detalles del caso, solo referencia y enlace", () => {
    const m = templates.novedad({ name: "Ana López", reference: "NF-ABC12345", what: "Tienes un mensaje nuevo de tu abogado." });
    expect(m.subject).toBe("Novedades en tu solicitud NF-ABC12345");
    expect(m.text).toContain("Hola, Ana:");
    expect(m.text).toMatch(/\/portal\/solicitudes\/NF-ABC12345/);
  });
  it("sin cuenta no ofrece enlace al portal", () => {
    const m = templates.solicitudRecibida({ name: "Ana", reference: "NF-1", serviceName: "Pagaré", hasAccount: false });
    expect(m.text).not.toContain("/portal");
    expect(m.text).toContain("NF-1");
  });
});
