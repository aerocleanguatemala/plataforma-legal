import Link from "next/link";
import { getSession } from "@/lib/session";

export async function AccountLink() {
  const session = await getSession();
  return session ? (
    <Link href="/portal" className="whitespace-nowrap rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink">Mi cuenta</Link>
  ) : (
    <Link href="/ingresar" className="whitespace-nowrap rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink">Ingresar</Link>
  );
}
