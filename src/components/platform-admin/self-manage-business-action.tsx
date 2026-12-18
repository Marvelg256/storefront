'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { assignSelfAsBusinessAdminAction } from '@/app/platform/actions';

export function SelfManageBusinessAction({ businessId }: { businessId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function handleAssign() {
    if (!window.confirm('Manage this business yourself? You will become its Business Admin while keeping Platform Owner access.')) return;

    setBusy(true);
    setMessage('');
    const result = await assignSelfAsBusinessAdminAction(businessId);
    if (!result.success) {
      setMessage(result.error ?? 'Unable to enable business management.');
      setBusy(false);
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={handleAssign}
        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-900 shadow-xs transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        {busy ? 'Enabling workspace...' : 'Manage This Business'}
        <ArrowUpRight className="size-3.5" />
      </button>
      {message && <span role="alert" className="text-xs text-rose-700">{message}</span>}
    </div>
  );
}
