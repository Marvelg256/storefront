# STOREfront media storage roadmap

## V1 decision

STOREfront owns the image delivery boundary for the first release. Merchants upload JPG, PNG, or WebP images through the authenticated application route. The browser resizes images before upload; the server validates the actual bytes, MIME type, dimensions, quota, and tenant path. Originals are kept in the private `storefront-assets` bucket and public storefronts use the existing controlled signed-URL delivery.

This keeps the product predictable for customers and avoids making the storefront depend on a merchant's Google Drive permissions, link format, throttling, account status, or file organization.

The initial quota is 100 MB per business. Product, logo, and hero limits are intentionally bounded. The database records byte size, MIME type, and dimensions so usage can be measured before choosing a larger storage provider.

## Why Google Drive is not the primary V1 provider

Google Drive links are not a reliable image CDN contract. Files may be private, links may require redirects or cookies, preview URLs can change, bandwidth can be throttled, and a merchant can move or delete the file. It also makes tenant-safe validation, deletion, publication, and cache behavior harder. Google Drive can be considered later as an explicitly optional import/provider, but it should not be the default public asset source.

## Later options, in order of evidence

1. Continue with Supabase Storage while the pilot remains within the quota and latency budget.
2. Add a provider adapter only when measured usage or delivery cost requires it. The adapter should preserve the database path/asset contract and keep provider credentials server-only.
3. Evaluate Cloudflare R2 or another object store for lower-cost scale, normally behind a CDN/image transformation layer.
4. Consider Cloudinary or an equivalent media service if automatic transformations, responsive variants, and editing become a real product requirement.
5. Treat video, arbitrary files, full media libraries, unlimited history, and complex editing as separate capabilities; do not commit to them in V1.

## Compression and quality

Client-side resizing reduces transfer and storage size while preserving the image's aspect ratio. The current encoder targets WebP quality 0.86 and a bounded maximum dimension. The server still validates the resulting file. This is not lossless, so the limits should be adjusted only after viewing representative merchant images; the original local file is not silently exposed or retained by STOREfront.

## Pilot measurement

Use the stored metadata to report per-business and aggregate media usage, upload failure rate, average image size, and the number of orphan cleanup failures. Revisit provider selection only after real pilot data is available.
