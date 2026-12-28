import { BRAND } from "@/lib/brand";

/** Nombre de la marca como logo: una línea vertical dorada separa sus dos palabras (Legal | Fix). Los lectores de pantalla leen el nombre normal. */
export function Logo({ className = "logo" }: { className?: string }) {
  const [first, second] = BRAND.split(/(?<=[a-z])(?=[A-Z])/);
  return (
    <span className={className}>
      <span className="sr-only">{BRAND}</span>
      <span aria-hidden="true" className="whitespace-nowrap">
        {first}
        {second && <><i className="logo-linea" />{second}</>}
      </span>
    </span>
  );
}
