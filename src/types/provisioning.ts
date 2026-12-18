export interface CreateBusinessInput {
  name: string;
  slug: string;
  industry: string;
  adminEmail: string;
  adminDisplayName: string;
  whatsappNumber?: string;
  manageSelf?: boolean;
}

export type InvitationStatus = 'sent' | 'existing_user' | 'already_active' | 'self_managed';

export type CreateBusinessResult =
  | {
      success: true;
      businessId: string;
      businessName: string;
      slug: string;
      lifecycleStatus: 'setup';
      invitationStatus: InvitationStatus;
    }
  | {
      success: false;
      error: string;
    };
