import { logout } from '@/app/auth/actions';

export function LogoutForm() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
      >
        Sign out
      </button>
    </form>
  );
}
