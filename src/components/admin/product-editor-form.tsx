'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, Category, Tenant, StockStatus } from '@/types/storefront';
import {
  ArrowLeft,
  Upload,
  Check,
  Eye,
  AlertCircle,
} from 'lucide-react';

interface ProductEditorFormProps {
  initialProduct?: Product;
  categories: Category[];
  tenant: Tenant;
  isNew?: boolean;
}

export function ProductEditorForm({
  initialProduct,
  categories,
  tenant,
  isNew = false,
}: ProductEditorFormProps) {
  const [name, setName] = useState(initialProduct?.name || '');
  const [tagline, setTagline] = useState(initialProduct?.tagline || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || categories[0]?.id || '');
  const [price, setPrice] = useState<string>(
    initialProduct?.price !== undefined && initialProduct?.price !== null
      ? initialProduct.price.toString()
      : ''
  );
  const [comparePrice, setComparePrice] = useState<string>(
    initialProduct?.compareAtPrice ? initialProduct.compareAtPrice.toString() : ''
  );
  const [isPriceOnRequest, setIsPriceOnRequest] = useState(
    initialProduct ? initialProduct.price === null : false
  );
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    initialProduct?.stockStatus || 'in_stock'
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-8 max-w-4xl pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-1.5 rounded text-neutral-500 hover:bg-neutral-200/60 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              {isNew ? 'Create New Product' : `Edit: ${initialProduct?.name}`}
            </h1>
            <p className="text-xs text-neutral-500">
              {isNew ? 'Add an item to your storefront catalog' : 'Modify product pricing, details, and availability'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isNew && initialProduct && (
            <Link
              href={`/${tenant.slug}/products/${initialProduct.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <Eye className="size-3.5" />
              <span>Preview</span>
            </Link>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
          >
            <Check className="size-3.5" />
            <span>{isNew ? 'Publish to Catalog' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <Check className="size-4 text-emerald-600" />
          <span>Product details successfully saved (mock update).</span>
        </div>
      )}

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Column (2 cols) */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {/* General Information Card */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-4 shadow-2xs">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Basic Information
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Minimalist Aluminum Desk Lamp"
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Tagline / Subtitle (Optional)
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. 40mm drivers with 40h battery life"
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed specifications, material information, or purpose..."
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>
          </div>

          {/* Pricing & Visibility Card */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-4 shadow-2xs">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Pricing Configuration
            </h2>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPriceOnRequest}
                onChange={(e) => setIsPriceOnRequest(e.target.checked)}
                className="size-3.5 rounded border-neutral-300 text-neutral-900"
              />
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Price on Request (Hide numerical price, show inquiry prompt)
              </span>
            </label>

            {!isPriceOnRequest && (
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Retail Price ({tenant.currency.symbol}) *
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Compare at Price (Discount strike-through)
                  </label>
                  <input
                    type="number"
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value)}
                    placeholder="0.00"
                    className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Product Media Mockup */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Product Imagery
              </h2>
              <span className="text-[11px] text-neutral-400">Up to 5 images</span>
            </div>

            <div className="flex flex-wrap gap-3">
              {initialProduct?.images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative size-20 rounded-md border border-neutral-200 overflow-hidden bg-neutral-100 dark:border-neutral-800"
                >
                  <Image src={img.url} alt={img.alt} fill sizes="80px" className="object-cover" />
                </div>
              ))}

              <div className="flex size-20 flex-col items-center justify-center rounded-md border border-dashed border-neutral-300 bg-neutral-50 hover:bg-neutral-100 cursor-pointer dark:border-neutral-700 dark:bg-neutral-800/40 text-neutral-400">
                <Upload className="size-4" />
                <span className="text-[10px] mt-1">Upload</span>
              </div>
            </div>
            <p className="text-[11px] text-neutral-400">
              Recommended format: JPG, WebP, or PNG with a 4:5 vertical aspect ratio.
            </p>
          </div>
        </div>

        {/* Sidebar Column (1 col) */}
        <div className="flex flex-col gap-6">
          {/* Organization & Category */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 flex flex-col gap-4 shadow-2xs">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Organization
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Availability Status
              </label>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                className="rounded-md border border-neutral-200 bg-white p-2.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
              >
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="sold_out">Sold Out</option>
              </select>
            </div>
          </div>

          {/* WhatsApp Direct Ordering Notice */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900/40 text-xs text-neutral-600 dark:text-neutral-400 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-white">
              <AlertCircle className="size-4 text-emerald-600" />
              <span>WhatsApp Integration</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              When customers click &quot;Order on WhatsApp&quot;, the title, selected variant, and price will automatically populate in their chat with your business number.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
