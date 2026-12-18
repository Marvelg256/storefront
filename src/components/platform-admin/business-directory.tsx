'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Search } from 'lucide-react';
import clsx from 'clsx';
import type { PlatformBusiness } from '@/types/platform';

interface BusinessDirectoryProps {
  businesses: PlatformBusiness[];
  initialStatus?: string;
}

export function BusinessDirectory({ businesses, initialStatus = 'all' }: BusinessDirectoryProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);
  const [searchQuery, setSearchQuery] = useState('');

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700 ring-1 ring-gray-600/10',
    setup: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20',
    pending_approval: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
    approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
    suspended: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  };

  const statusLabels: Record<string, string> = {
    draft: 'Draft',
    setup: 'Setup',
    pending_approval: 'Pending Approval',
    approved: 'Live / Approved',
    suspended: 'Suspended',
  };

  const counts: Record<string, number> = {
    all: businesses.length,
    pending_approval: 0,
    approved: 0,
    setup: 0,
    draft: 0,
    suspended: 0,
  };
  for (const b of businesses) {
    if (counts[b.status] !== undefined) {
      counts[b.status] += 1;
    }
  }

  const query = searchQuery.trim().toLowerCase();
  const filteredBusinesses = businesses.filter((b) => {
    if (selectedStatus !== 'all' && b.status !== selectedStatus) {
      return false;
    }
    if (query) {
      const matchName = b.name.toLowerCase().includes(query);
      const matchSlug = b.slug.toLowerCase().includes(query);
      const matchOwner = b.ownerName.toLowerCase().includes(query);
      const matchIndustry = b.industry.toLowerCase().includes(query);
      return matchName || matchSlug || matchOwner || matchIndustry;
    }
    return true;
  });

  const filterTabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'pending_approval', label: 'Pending Approval', count: counts.pending_approval },
    { key: 'approved', label: 'Live', count: counts.approved },
    { key: 'setup', label: 'Setup', count: counts.setup },
    { key: 'draft', label: 'Draft', count: counts.draft },
    { key: 'suspended', label: 'Suspended', count: counts.suspended },
  ];

  return (
    <div className="space-y-6">
      {/* Search and Tabs Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by business name, slug, owner, or industry..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black transition-all"
            />
          </div>
          <p className="text-xs text-gray-500 self-center sm:self-auto">
            Showing {filteredBusinesses.length} of {businesses.length} businesses
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-gray-200">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedStatus(tab.key)}
              className={clsx(
                'px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5',
                selectedStatus === tab.key
                  ? 'bg-gray-900 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              <span>{tab.label}</span>
              <span
                className={clsx(
                  'px-1.5 py-0.2 rounded-full text-[10px]',
                  selectedStatus === tab.key ? 'bg-white/20 text-white' : 'bg-gray-200/80 text-gray-700'
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Businesses Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/60 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Business & Slug</th>
                <th className="px-5 py-3.5">Admin Contact</th>
                <th className="px-5 py-3.5">Lifecycle State</th>
                <th className="px-5 py-3.5">Storefront</th>
                <th className="px-5 py-3.5 hidden lg:table-cell">Created</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
              {filteredBusinesses.map((biz) => (
                <tr key={biz.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-gray-900">{biz.name}</div>
                    <div className="text-gray-500 text-xs mt-0.5">/{biz.slug} · {biz.industry}</div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-700">
                    <div className="font-medium text-gray-900 text-xs">{biz.ownerName}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      {biz.contact.whatsappNumber ? `WhatsApp: ${biz.contact.whatsappNumber}` : (biz.contact.phone ? `Phone: ${biz.contact.phone}` : 'No phone listed')}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className={clsx('px-2.5 py-1 rounded-md text-xs font-semibold inline-block', statusColors[biz.status] || 'bg-gray-100 text-gray-700')}>
                      {statusLabels[biz.status] || biz.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {biz.storefrontAvailability ? (
                      <a
                        href={`/${biz.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        <span className="size-1.5 rounded-full bg-emerald-500"></span>
                        Live Publicly ↗
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400 font-medium">Offline (Private)</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap hidden lg:table-cell text-xs text-gray-500">
                    {format(new Date(biz.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right space-x-2">
                    {biz.status === 'pending_approval' && (
                      <Link
                        href="/platform/approvals"
                        className="px-2.5 py-1.5 bg-amber-900 hover:bg-amber-950 text-white font-semibold rounded text-xs transition-colors"
                      >
                        Review
                      </Link>
                    )}
                    <Link
                      href={`/platform/businesses/${biz.id}`}
                      className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium rounded text-xs transition-colors"
                    >
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredBusinesses.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 text-xs sm:text-sm">
                    No businesses match the selected filter or search term.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
