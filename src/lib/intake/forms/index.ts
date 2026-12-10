import type { IntakeForm } from "../types";
import { constitucionSociedad } from "./constitucion-sociedad";

export const INTAKE_FORMS: IntakeForm[] = [constitucionSociedad];

/** Formulario de requisitos del servicio, si tiene uno. */
export function formForService(slug: string): IntakeForm | null {
  return INTAKE_FORMS.find((f) => f.services.includes(slug)) ?? null;
}

export function formById(id: string): IntakeForm | null {
  return INTAKE_FORMS.find((f) => f.id === id) ?? null;
}
