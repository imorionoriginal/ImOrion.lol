import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-in flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <h1 className="display text-[30px]">Nothing in this part of the sky</h1>
      <p className="mt-2 text-fg-2">This page doesn&apos;t exist, or it moved.</p>
      <Link href="/" className="btn btn-solid mt-6">
        Back home
      </Link>
    </main>
  );
}
