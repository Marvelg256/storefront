'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { createBusinessAction } from '@/app/platform/actions';

interface CreateBusinessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SuccessState {
  businessId: string;
  businessName: string;
  slug: string;
  invitationStatus: string;
}

export function CreateBusinessModal({ isOpen, onClose }: CreateBusinessModalProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [manageSelf, setManageSelf] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    const formData = new FormData(event.currentTarget);
    const result = await createBusinessAction({
      name: String(formData.get('name') || ''),
      slug: String(formData.get('slug') || ''),
      industry: String(formData.get('industry') || ''),
      adminEmail: String(formData.get('adminEmail') || ''),
      adminDisplayName: String(formData.get('adminDisplayName') || ''),
      whatsappNumber: String(formData.get('whatsapp') || ''),
      manageSelf,
    });

    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error);
      return;
    }

    setSuccess({
      businessId: result.businessId,
      businessName: result.businessName,
      slug: result.slug,
      invitationStatus: result.invitationStatus,
    });
    router.refresh();
  }

  function handleClose() {
    setSuccess(null);
    setErrorMessage('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Provision New Business</h2>
          <button onClick={handleClose} className="text-gray-400 transition-colors hover:text-gray-600" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!success ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 overflow-y-auto p-6">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-sm font-medium text-gray-700">Business Name</label>
              <input required type="text" id="name" name="name" className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition-all focus:border-black focus:ring-2 focus:ring-black" placeholder="e.g. Acme Corp" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="slug" className="text-sm font-medium text-gray-700">Store Slug</label>
              <input required type="text" id="slug" name="slug" className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition-all focus:border-black focus:ring-2 focus:ring-black" placeholder="e.g. acme-corp" />
            </div>
            <fieldset className="flex flex-col gap-2 rounded-lg border border-gray-200 p-4">
              <legend className="px-1 text-sm font-medium text-gray-700">Business administrator</legend>
              <label className="flex items-start gap-2 text-sm text-gray-700">
                <input type="radio" name="adminMode" checked={!manageSelf} onChange={() => setManageSelf(false)} />
                <span>Invite another person</span>
              </label>
              <label className="flex items-start gap-2 text-sm text-gray-700">
                <input type="radio" name="adminMode" checked={manageSelf} onChange={() => setManageSelf(true)} />
                <span><strong>I&apos;ll manage this business myself</strong><span className="block text-xs text-gray-500">You will keep Platform Owner access and also manage this specific business.</span></span>
              </label>
            </fieldset>
            {!manageSelf && <div className="flex flex-col gap-1.5">
              <label htmlFor="adminDisplayName" className="text-sm font-medium text-gray-700">Business Admin Name</label>
              <input type="text" id="adminDisplayName" name="adminDisplayName" className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition-all focus:border-black focus:ring-2 focus:ring-black" placeholder="Full name of admin (optional)" />
            </div>}
            {!manageSelf && <div className="flex flex-col gap-1.5">
              <label htmlFor="adminEmail" className="text-sm font-medium text-gray-700">Business Admin Email</label>
              <input required type="email" id="adminEmail" name="adminEmail" className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition-all focus:border-black focus:ring-2 focus:ring-black" placeholder="admin@example.com" />
            </div>}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="whatsapp" className="text-sm font-medium text-gray-700">Contact / WhatsApp</label>
              <input type="text" id="whatsapp" name="whatsapp" className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition-all focus:border-black focus:ring-2 focus:ring-black" placeholder="+1 234 567 8900" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="industry" className="text-sm font-medium text-gray-700">Category / Industry</label>
              <select id="industry" name="industry" className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition-all focus:border-black focus:ring-2 focus:ring-black">
                <option value="Retail">Retail</option>
                <option value="Electronics">Electronics</option>
                <option value="Food & Beverage">Food &amp; Beverage</option>
                <option value="Health & Beauty">Health &amp; Beauty</option>
                <option value="Fashion">Fashion</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <p className="rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-500">New businesses always begin in <strong>Setup</strong>. Only the approval workflow can publish a storefront.</p>
            {errorMessage && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>}
            <div className="mt-1 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
              <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">Cancel</button>
              <button disabled={isSubmitting} type="submit" className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-50">{isSubmitting ? 'Provisioning...' : 'Provision Business'}</button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600"><Check className="h-7 w-7" /></div>
            <div>
              <h3 className="text-xl font-bold tracking-tight text-gray-900">Business Provisioned</h3>
              <p className="mt-2 text-sm text-gray-500">{success.businessName} is ready at <code>/{success.slug}</code>.</p>
            </div>
            <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 text-left text-xs">
              <div className="flex justify-between border-b border-gray-200 py-1"><span className="text-gray-500">Business ID:</span><span className="font-mono text-[10px]">{success.businessId}</span></div>
              <div className="flex justify-between border-b border-gray-200 py-1"><span className="text-gray-500">Lifecycle:</span><span className="font-semibold">Setup</span></div>
              <div className="flex justify-between py-1"><span className="text-gray-500">Access:</span><span className="font-semibold capitalize">{success.invitationStatus.replace('_', ' ')}</span></div>
            </div>
            {success.invitationStatus === 'self_managed' ? <button type="button" onClick={() => router.push(`/dashboard/${success.businessId}`)} className="mt-2 rounded-md bg-black px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90">Open Business Setup</button> : <button type="button" onClick={handleClose} className="mt-2 rounded-md bg-black px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90">Done</button>}
          </div>
        )}
      </div>
    </div>
  );
}
