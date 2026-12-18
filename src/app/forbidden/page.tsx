import Link from 'next/link';

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAFAF8] px-6 py-12 dark:bg-neutral-950">
      <section className="max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">403</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Access not authorized
        </h1>
        <p className="mt-3 text-sm text-neutral-500">
          Your account is authenticated, but it does not have permission for this workspace.
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900">
          Return home
        </Link>
      </section>
    </main>
  );
}
