# STOREfront Media and Storage Roadmap

This document records the future media direction so storage decisions remain deliberate as STOREfront grows.

## V1 decision

The primary V1 media provider is Supabase Storage.

Product and business image metadata remains in PostgreSQL. Files use tenant-safe UUID paths such as:

```text
businesses/{business_id}/products/{product_id}/{image_id}.webp
businesses/{business_id}/branding/logo.webp
```

V1 should enforce file type, file-size, image-dimension, per-business quota, and orphan-cleanup rules. Uploads should be resized and compressed before storage.

The original upload should not automatically be retained forever. Storage usage must remain predictable for the free pilot.

## Future options

The following are future capabilities, not requirements for the current product:

### Google Drive image source — optional provider

Allow a merchant to import or reference an image from Google Drive when they prefer managing files there.

This should not be implemented as unrestricted URL hotlinking. A future implementation must consider Google OAuth, file permissions, stable image retrieval, moved/deleted files, link validation, caching, and privacy boundaries.

Use this only if merchants demonstrate a real need for it.

### Multi-provider storage — architecture capability

Keep application code behind a media repository/provider interface so storage can later move between Supabase Storage, Cloudflare R2, S3, or another provider.

The database should store an internal media reference and provider metadata, not make provider-specific public URLs the core business model.

Do not add multiple providers until a real operational need exists.

### Cloudinary — optional managed image service

Consider Cloudinary if STOREfront needs advanced transformations, responsive image variants, automatic optimization, cropping, or a media-processing workflow without building those systems ourselves.

Tradeoff: another vendor, another billing model, and more provider coupling.

### Cloudflare R2 — future object-storage migration

Consider R2 when image volume or public delivery makes Supabase Storage unsuitable or expensive.

The application should first have a provider abstraction and a migration plan before moving existing assets.

R2 is not a reason to change the V1 architecture prematurely.

### Video storage — later media type

Do not support video in V1. Video introduces much larger files, processing, thumbnails, streaming, moderation, and bandwidth concerns.

Revisit only after image storage and usage patterns are understood.

### Arbitrary file uploads — intentionally deferred

Do not allow arbitrary files such as executables, documents, or unknown MIME types through the merchant image flow.

If documents are needed later, create a separate file type, bucket policy, validation policy, and access model.

### Full media library — later management surface

Consider a media library when merchants need to search, reuse, rename, replace, archive, or inspect many assets.

Until then, product images and branding assets can remain managed in their existing business contexts.

### Unlimited image history — not recommended by default

Do not retain every replaced image forever. This creates uncontrolled storage growth.

If history becomes valuable, use explicit retention rules, archive states, quotas, and cleanup policies.

### Complex image editing — later product capability

Do not build a full editor in V1. Basic resize, compression, crop, and format conversion are sufficient.

Revisit advanced editing only when merchants request it and the cost/complexity is justified.

## Suggested activation order

```text
Supabase Storage with limits
        ↓
usage measurement and cleanup
        ↓
provider abstraction
        ↓
optional Google Drive import, if validated by demand
        ↓
R2/Cloudinary evaluation, if scale requires it
        ↓
media library and richer media types
        ↓
video or advanced editing
```

## Decision rule

Do not add a provider because it is theoretically cheaper or more powerful. Add one when measured storage usage, delivery cost, reliability, or merchant demand creates a concrete problem that the current provider cannot solve economically.
