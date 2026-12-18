import { PlatformBusiness, PlatformEvent, PlatformNotification } from '@/types/platform';

// In-memory mock database
const db = {
  businesses: [
    {
      id: 'biz-1',
      name: 'Meridian Supply',
      slug: 'meridian-supply',
      ownerName: 'Sarah Jenkins',
      ownerEmail: 'sarah@meridiansupply.co',
      contact: {
        phone: '+46 8 123 4567',
        whatsappNumber: '4681234567',
      },
      industry: 'Retail',
      status: 'approved' as const,
      createdAt: '2026-08-15T10:00:00Z',
      updatedAt: '2026-08-20T14:30:00Z',
      storefrontAvailability: true,
    },
    {
      id: 'biz-2',
      name: 'Pulse Gear',
      slug: 'pulse-gear',
      ownerName: 'Marcus Roth',
      ownerEmail: 'marcus@pulsegear.de',
      contact: {
        phone: '+49 30 987654',
        whatsappNumber: '4930987654',
      },
      industry: 'Electronics',
      status: 'approved' as const,
      createdAt: '2026-08-18T09:15:00Z',
      updatedAt: '2026-08-22T11:45:00Z',
      storefrontAvailability: true,
    },
    {
      id: 'biz-3',
      name: 'Vela Coffee Roasters',
      slug: 'vela-coffee',
      ownerName: 'Elena Rossi',
      ownerEmail: 'elena@velacoffee.it',
      contact: {
        whatsappNumber: '393456789012',
      },
      industry: 'Food & Beverage',
      status: 'pending_approval' as const,
      createdAt: '2026-09-10T16:20:00Z',
      updatedAt: '2026-09-15T08:10:00Z',
      storefrontAvailability: false,
    },
    {
      id: 'biz-4',
      name: 'Aura Botanicals',
      slug: 'aura-botanicals',
      ownerName: 'James Chen',
      ownerEmail: 'james@aurabotanicals.com',
      contact: {},
      industry: 'Health & Beauty',
      status: 'setup' as const,
      createdAt: '2026-09-12T11:00:00Z',
      updatedAt: '2026-09-12T11:05:00Z',
      storefrontAvailability: false,
    },
    {
      id: 'biz-5',
      name: 'Onyx Leather Goods',
      slug: 'onyx-leather',
      ownerName: 'David Miller',
      ownerEmail: 'david@onyxleather.com',
      contact: {
        phone: '+1 555 123 4567',
      },
      industry: 'Fashion',
      status: 'suspended' as const,
      createdAt: '2026-07-01T09:00:00Z',
      updatedAt: '2026-09-01T10:00:00Z',
      storefrontAvailability: false,
    },
    {
      id: 'biz-6',
      name: 'Nomad Provisions',
      slug: 'nomad-provisions',
      ownerName: 'Alex Vance',
      ownerEmail: 'alex@nomadprovisions.co',
      contact: {},
      industry: 'Outdoor',
      status: 'draft' as const,
      createdAt: '2026-09-18T14:00:00Z',
      updatedAt: '2026-09-18T14:00:00Z',
      storefrontAvailability: false,
    }
  ] as PlatformBusiness[],
  events: [
    {
      id: 'evt-1',
      businessId: 'biz-3',
      type: 'approval_requested',
      description: 'Vela Coffee Roasters submitted storefront for approval',
      createdAt: '2026-09-15T08:10:00Z',
    },
    {
      id: 'evt-2',
      businessId: 'biz-4',
      type: 'business_created',
      description: 'Aura Botanicals business created',
      createdAt: '2026-09-12T11:00:00Z',
    },
    {
      id: 'evt-3',
      businessId: 'biz-2',
      type: 'approved',
      description: 'Pulse Gear approved and storefront activated',
      createdAt: '2026-08-22T11:45:00Z',
    },
    {
      id: 'evt-4',
      businessId: 'biz-5',
      type: 'suspended',
      description: 'Onyx Leather Goods suspended due to policy violation',
      createdAt: '2026-09-01T10:00:00Z',
    }
  ] as PlatformEvent[],
  notifications: [
    {
      id: 'notif-1',
      type: 'alert',
      message: 'Action Required: Vela Coffee Roasters submitted storefront for approval.',
      read: false,
      createdAt: '2026-09-15T08:10:00Z',
      relatedBusinessId: 'biz-3',
    },
    {
      id: 'notif-2',
      type: 'info',
      message: 'Platform update: Server maintenance scheduled for Sep 25.',
      read: false,
      createdAt: '2026-09-18T09:00:00Z',
    },
    {
      id: 'notif-3',
      type: 'warning',
      message: 'Notice: Onyx Leather Goods terms of service review pending.',
      read: true,
      createdAt: '2026-09-01T10:00:00Z',
      relatedBusinessId: 'biz-5',
    }
  ] as PlatformNotification[],
};

// Data access functions
export async function getBusinesses() {
  return [...db.businesses];
}

export async function getBusiness(id: string) {
  return db.businesses.find(b => b.id === id) || null;
}

export async function getPendingApprovals() {
  return db.businesses.filter(b => b.status === 'pending_approval');
}

export async function getEvents() {
  return [...db.events].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getNotifications() {
  return [...db.notifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getUnreadNotificationsCount() {
  return db.notifications.filter(n => !n.read).length;
}

// Mutations
export async function updateBusinessStatus(id: string, status: PlatformBusiness['status']) {
  const business = db.businesses.find(b => b.id === id);
  if (!business) throw new Error('Business not found');
  
  business.status = status;
  business.updatedAt = new Date().toISOString();
  
  if (status === 'approved') {
    business.storefrontAvailability = true;
  } else if (status === 'suspended' || status === 'setup') {
    business.storefrontAvailability = false;
  }
  
  // Create an event
  const eventTypeMap: Record<string, PlatformEvent['type']> = {
    'approved': 'approved',
    'setup': 'changes_requested',
    'suspended': 'suspended'
  };
  
  const type = eventTypeMap[status] || 'status_changed';
  db.events.unshift({
    id: `evt-${Date.now()}`,
    businessId: id,
    type,
    description: `Business status updated to ${status}`,
    createdAt: new Date().toISOString(),
  });
  
  return business;
}

export async function createBusiness(data: Partial<PlatformBusiness>) {
  const newBusiness: PlatformBusiness = {
    id: `biz-${Date.now()}`,
    name: data.name || 'New Business',
    slug: data.slug || `new-business-${Date.now()}`,
    ownerName: data.ownerName || 'Unknown',
    ownerEmail: data.ownerEmail || '',
    contact: data.contact || {},
    industry: data.industry || 'Retail',
    status: data.status || 'draft',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    storefrontAvailability: false,
  };
  
  db.businesses.unshift(newBusiness);
  
  db.events.unshift({
    id: `evt-${Date.now()}`,
    businessId: newBusiness.id,
    type: 'business_created',
    description: `${newBusiness.name} business created by platform owner`,
    createdAt: new Date().toISOString(),
  });
  
  return newBusiness;
}

export async function markNotificationsRead() {
  db.notifications.forEach(n => n.read = true);
}
