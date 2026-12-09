import { randomInt } from "node:crypto";

// Sin caracteres ambiguos (0/O, 1/I/L) para que el cliente pueda dictarlo por teléfono.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function newReference() {
  let out = "";
  for (let i = 0; i < 8; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return `NF-${out}`;
}
