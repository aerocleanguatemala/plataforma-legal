import Link from "next/link";
import { getSession } from "@/lib/session";

const DEFAULT = "whitespace-nowrap rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink";

export async function AccountLink({ className = DEFAULT }: { className?: string }) {
  const session = await getSession();
  return session ? (
    <Link href="/portal" className={className}>Mi cuenta</Link>
  ) : (
    <Link href="/ingresar" className={className}>Ingresar</Link>
  );
}
