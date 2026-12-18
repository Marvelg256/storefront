'use client';

import { useState } from 'react';
import { PlatformHeader } from '@/components/platform/platform-header';
import { PlatformHero } from '@/components/platform/platform-hero';
import { PlatformHowItWorks } from '@/components/platform/platform-how-it-works';
import { PlatformPipelineDemo } from '@/components/platform/platform-pipeline-demo';
import { PlatformTenantsSection } from '@/components/platform/platform-tenants-section';
import { PlatformIndustries } from '@/components/platform/platform-industries';
import { PlatformValuePillars } from '@/components/platform/platform-value-pillars';
import { PlatformFinalCta } from '@/components/platform/platform-final-cta';
import { PlatformFooter } from '@/components/platform/platform-footer';
import { PlatformCreateModal } from '@/components/platform/platform-create-modal';

export default function PlatformLandingPage() {
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const handleOpenCreateModal = () => {
    setCreateModalOpen(true);
  };

  const handleCloseCreateModal = () => {
    setCreateModalOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF8] text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 transition-colors selection:bg-neutral-900 selection:text-white dark:selection:bg-white dark:selection:text-neutral-900">
      {/* 1. Fixed Platform Glass Header */}
      <PlatformHeader onCreateClick={handleOpenCreateModal} />

      <main className="flex-1 flex flex-col">
        {/* 2. Hero Section with Interactive Multi-Tenant Device Simulator */}
        <PlatformHero onCreateClick={handleOpenCreateModal} />

        {/* 3. Interactive How It Works Progression */}
        <PlatformHowItWorks />

        {/* 4. Live Interactive Workflow Demonstration (Admin -> Storefront -> Customer) */}
        <PlatformPipelineDemo />

        {/* 5. Multi-Tenant Architectural Showcase (Meridian Supply vs Pulse Gear) */}
        <PlatformTenantsSection />

        {/* 6. Physical Retail Industry Grid */}
        <PlatformIndustries />

        {/* 7. Quiet Commerce Philosophy & Value Pillars */}
        <PlatformValuePillars />

        {/* 8. High-Impact Concluding Call to Action */}
        <PlatformFinalCta onCreateClick={handleOpenCreateModal} />
      </main>

      {/* 9. Official Platform Footer */}
      <PlatformFooter onCreateClick={handleOpenCreateModal} />

      {/* 10. Interactive Storefront Reservation Modal */}
      <PlatformCreateModal
        isOpen={createModalOpen}
        onClose={handleCloseCreateModal}
      />
    </div>
  );
}
