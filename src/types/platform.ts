export type BusinessStatus = 'draft' | 'setup' | 'pending_approval' | 'approved' | 'suspended';

export interface PlatformBusiness {
  id: string;
  name: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  contact: {
    phone?: string;
    whatsappNumber?: string;
  };
  industry: string;
  status: BusinessStatus;
  createdAt: string;
  updatedAt: string;
  storefrontAvailability: boolean;
}

export type PlatformEventType =
  | 'business_created'
  | 'status_changed'
  | 'approval_requested'
  | 'approved'
  | 'changes_requested'
  | 'suspended';

export interface PlatformEvent {
  id: string;
  businessId: string;
  type: PlatformEventType;
  description: string;
  createdAt: string;
}

export type NotificationType = 'info' | 'warning' | 'alert' | 'success';

export interface PlatformNotification {
  id: string;
  type: NotificationType;
  message: string;
  read: boolean;
  createdAt: string;
  relatedBusinessId?: string;
}
