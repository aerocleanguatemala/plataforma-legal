import type { IntakeAnswers, IntakeForm } from "../types";
import { constitucionSociedad } from "./constitucion-sociedad";
import { corporativoForms } from "./corporativo";
import { registrosForms } from "./registros";
import { contratosForms } from "./contratos";
import { contratosTipicos } from "./contratos-tipicos";
import { litigioForms } from "./litigio";
import { familiaLaboralForms } from "./familia-laboral";
import { contactoAbogado } from "./contacto-abogado";

export const INTAKE_FORMS: IntakeForm[] = [constitucionSociedad, ...corporativoForms, ...registrosForms, ...contratosTipicos, ...contratosForms, ...litigioForms, ...familiaLaboralForms, contactoAbogado];

/** Formulario de requisitos del servicio, si tiene uno. */
export function formForService(slug: string): IntakeForm | null {
  return INTAKE_FORMS.find((f) => f.services.includes(slug)) ?? null;
}

export function formById(id: string): IntakeForm | null {
  return INTAKE_FORMS.find((f) => f.id === id) ?? null;
}

/** Respuestas iniciales para un servicio: lo que se llena solo según el servicio pedido. */
export function prefillFor(form: IntakeForm, slug: string): IntakeAnswers {
  return structuredClone(form.prefill?.[slug] ?? {});
}
