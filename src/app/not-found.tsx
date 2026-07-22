import Link from "next/link";
import { ErrorState } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <ErrorState title="Not Found" message="That route does not exist or the report identifier is incomplete." />
      <Link href="/" className="mt-4 inline-block underline">Return home</Link>
    </main>
  );
}
