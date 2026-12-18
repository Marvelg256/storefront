import React from 'react';
import type { PublicStorefrontView } from '@/types/storefront-view';
import { EditorialTemplate } from '@/components/storefront/templates/editorial-template';
import { CatalogTemplate } from '@/components/storefront/templates/catalog-template';
import { FreshTemplate } from '@/components/storefront/templates/fresh-template';
import { ServiceTemplate } from '@/components/storefront/templates/service-template';
import { DEFAULT_TEMPLATE_KEY, DEFAULT_TEMPLATE_VERSION, getTemplateMetadata } from '@/lib/templates/registry';

export type TemplateComponent = React.ComponentType<{ view: PublicStorefrontView }>;

// Code-owned static map of implemented template renderers.
// Unknown keys must never execute arbitrary dynamic imports.
export const TEMPLATE_COMPONENTS: Record<string, TemplateComponent> = {
  editorial: EditorialTemplate,
  catalog: CatalogTemplate,
  fresh: FreshTemplate,
  service: ServiceTemplate,
};

export function resolveTemplate(
  templateKey?: string | null,
  version?: number | null
): TemplateComponent {
  const metadata = getTemplateMetadata(templateKey?.toLowerCase().trim(), version);
  if (metadata.version === version || !version || metadata.key !== templateKey?.toLowerCase().trim()) {
    return TEMPLATE_COMPONENTS[metadata.key];
  }

  if (process.env.NODE_ENV !== 'production') {
    console.warn(
      `[STOREfront Template Resolver] Template "${templateKey}" (version: ${version}) is not currently implemented in this runtime slice. Falling back to "${DEFAULT_TEMPLATE_KEY}" v${DEFAULT_TEMPLATE_VERSION}.`
    );
  }

  return TEMPLATE_COMPONENTS[DEFAULT_TEMPLATE_KEY];
}

export function StorefrontTemplateRenderer({ view }: { view: PublicStorefrontView }) {
  const template = getTemplateMetadata(view.template, view.templateVersion).key;
  switch (template) {
    case 'catalog':
      return <CatalogTemplate view={view} />;
    case 'fresh':
      return <FreshTemplate view={view} />;
    case 'service':
      return <ServiceTemplate view={view} />;
    case 'editorial':
    default:
      return <EditorialTemplate view={view} />;
  }
}
