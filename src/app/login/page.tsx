import Link from 'next/link';
import { LoginForm } from '@/components/auth/login-form';

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

function safeNextPath(value: string | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/platform';
  }
  return value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(next);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAFAF8] px-6 py-12 dark:bg-neutral-950">
      <section className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <Link href="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
          STOREfront
        </Link>
        <h1 className="mt-8 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Sign in to your workspace
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Use your authorized STOREfront account to continue.
        </p>
        <div className="mt-8">
          <LoginForm nextPath={nextPath} />
        </div>
      </section>
    </main>
  );
}
