import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';

const env = {};
for (const line of fs.readFileSync('.env.local', 'utf8').split('\n')) {
  const index = line.indexOf('=');
  if (index > 0) env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
}

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const checks = [];
const check = (name, condition, detail = '') => {
  checks.push(Boolean(condition));
  console.log(`${condition ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`);
};

async function createUser() {
  const email = `phase8-integrity-${Date.now()}-${randomUUID().slice(0, 8)}@example.invalid`;
  const password = `Phase8-${randomUUID()}-Aa1!`;
  const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: env.SUPABASE_SECRET_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  const user = await response.json();
  const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const login = await client.auth.signInWithPassword({ email, password });
  if (!response.ok || !user.id || login.error) throw new Error('controlled integrity user setup failed');
  return { id: user.id, client };
}

const owner = await createUser();
const slug = `phase8-service-${Date.now()}`;
const role = await admin.from('platform_members').insert({ user_id: owner.id, role: 'owner' });
check('Controlled platform owner created', !role.error, role.error?.message ?? '');

const provision = await owner.client.rpc('provision_business', {
  p_slug: slug,
  p_name: 'Phase 8 Service Integrity',
  p_industry: 'Service',
  p_admin_user_id: null,
  p_admin_display_name: null,
  p_admin_email: null,
  p_whatsapp_number: null,
  p_manage_self: true,
});
const businessId = provision.data?.business_id;
check('Self-managed service business provisioned', !provision.error && Boolean(businessId), provision.error?.message ?? '');

const settings = await owner.client.from('business_settings').update({
  description: 'A service business with no product catalog.',
  logo_path: `businesses/${businessId}/branding/logo.webp`,
  whatsapp_number: '15555550100',
}).eq('business_id', businessId);
check('Service readiness settings saved', !settings.error, settings.error?.message ?? '');

const draft = await owner.client.rpc('save_storefront_draft', {
  p_business_id: businessId,
  p_draft_content: {
    templateKey: 'service',
    templateVersion: 1,
    description: 'A service business with no product catalog.',
    heroHeadline: 'Book a consultation',
  },
  p_onboarding_answers: {},
});
check('Service template draft is saved authoritatively', !draft.error, draft.error?.message ?? '');

const submit = await owner.client.rpc('submit_business_for_approval', { p_business_id: businessId });
check('Service business submits with zero products and categories', !submit.error, submit.error?.message ?? '');

const submission = await admin.from('approval_submissions').select('id, revision_id, content_version').eq('business_id', businessId).eq('status', 'pending').single();
const revision = await admin.from('storefront_revisions').select('id, template_key, template_version, content_version').eq('id', submission.data?.revision_id).single();
check('Submission revision captures selected service template', !revision.error && revision.data.template_key === 'service' && revision.data.template_version === 1 && revision.data.content_version === submission.data.content_version, revision.error?.message ?? '');

const approval = await owner.client.rpc('approve_business_submission', { p_submission_id: submission.data?.id });
const publicRevision = await createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } }).rpc('get_public_storefront_revision', { p_slug: slug });
check('Published public revision uses the submitted service template', !approval.error && !publicRevision.error && publicRevision.data?.[0]?.template_key === 'service', approval.error?.message ?? publicRevision.error?.message ?? '');

const oldRevision = await admin.from('storefront_revisions').select('id, template_key, content_document').eq('id', submission.data?.revision_id).single();
const changedDraft = await owner.client.rpc('save_storefront_draft', {
  p_business_id: businessId,
  p_draft_content: { templateKey: 'editorial', templateVersion: 1, description: 'Changed draft' },
  p_onboarding_answers: {},
});
const oldRevisionAfter = await admin.from('storefront_revisions').select('id, template_key, content_document').eq('id', submission.data?.revision_id).single();
check('Changing draft cannot mutate an existing revision', !changedDraft.error && JSON.stringify(oldRevision.data) === JSON.stringify(oldRevisionAfter.data), changedDraft.error?.message ?? '');

const unsupported = await owner.client.rpc('save_storefront_draft', {
  p_business_id: businessId,
  p_draft_content: { templateKey: 'service', templateVersion: 999 },
  p_onboarding_answers: {},
});
check('Unsupported template version is rejected server-side', Boolean(unsupported.error), unsupported.error?.message ?? 'unexpected success');

const revisionUpdate = await owner.client.from('storefront_revisions').update({ template_key: 'editorial' }).eq('id', submission.data?.revision_id);
const revisionDelete = await owner.client.from('storefront_revisions').delete().eq('id', submission.data?.revision_id);
const revisionStillThere = await admin.from('storefront_revisions').select('id, template_key').eq('id', submission.data?.revision_id).single();
check('Published revision cannot be updated or deleted', !revisionStillThere.error && revisionStillThere.data?.template_key === 'service', revisionUpdate.error?.message ?? revisionDelete.error?.message ?? 'revision unchanged');

async function verifyCatalogTemplate(templateKey) {
  const templateSlug = `phase8-${templateKey}-${Date.now()}-${randomUUID().slice(0, 6)}`;
  const provisioned = await owner.client.rpc('provision_business', {
    p_slug: templateSlug,
    p_name: `Phase 8 ${templateKey}`,
    p_industry: templateKey,
    p_admin_user_id: null,
    p_admin_display_name: null,
    p_admin_email: null,
    p_whatsapp_number: null,
    p_manage_self: true,
  });
  const id = provisioned.data?.business_id;
  const settingUpdate = await owner.client.from('business_settings').update({ description: `${templateKey} test business`, logo_path: `businesses/${id}/branding/logo.webp`, whatsapp_number: '15555550101' }).eq('business_id', id);
  const category = await owner.client.from('categories').insert({ business_id: id, slug: `${templateKey}-category`, name: `${templateKey} category`, is_visible: true }).select('id').single();
  const product = await owner.client.from('products').insert({ business_id: id, category_id: category.data?.id, slug: `${templateKey}-product`, name: `${templateKey} product`, description: 'Runtime template product', price: 10, currency_code: 'USD', stock_status: 'in_stock', is_visible: true }).select('id').single();
  const saved = await owner.client.rpc('save_storefront_draft', { p_business_id: id, p_draft_content: { templateKey, templateVersion: 1, description: `${templateKey} test business` }, p_onboarding_answers: {} });
  const submitted = await owner.client.rpc('submit_business_for_approval', { p_business_id: id });
  const pendingSubmission = await admin.from('approval_submissions').select('id, revision_id').eq('business_id', id).eq('status', 'pending').single();
  const captured = await admin.from('storefront_revisions').select('template_key, template_version').eq('id', pendingSubmission.data?.revision_id).single();
  const approved = await owner.client.rpc('approve_business_submission', { p_submission_id: pendingSubmission.data?.id });
  const publicClient = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const published = await publicClient.rpc('get_public_storefront_revision', { p_slug: templateSlug });
  check(`${templateKey} template survives submission and approval`, !provisioned.error && !settingUpdate.error && !category.error && !product.error && !saved.error && !submitted.error && !captured.error && captured.data?.template_key === templateKey && captured.data?.template_version === 1 && !approved.error && published.data?.[0]?.template_key === templateKey, submitted.error?.message ?? approved.error?.message ?? '');
}

for (const templateKey of ['catalog', 'fresh', 'editorial']) await verifyCatalogTemplate(templateKey);

const ownerMutation = await owner.client.from('business_settings').update({ tagline: 'Platform correction' }).eq('business_id', businessId);
const stateAfterOwnerMutation = await owner.client.from('businesses').select('lifecycle_status').eq('id', businessId).single();
const storefrontAfterOwnerMutation = await owner.client.from('storefronts').select('publication_status').eq('business_id', businessId).single();
check('Platform Owner public-data edits force re-review', !ownerMutation.error && stateAfterOwnerMutation.data?.lifecycle_status === 'setup' && storefrontAfterOwnerMutation.data?.publication_status === 'unpublished', ownerMutation.error?.message ?? '');

const directLifecycle = await owner.client.from('businesses').update({ lifecycle_status: 'approved' }).eq('id', businessId);
const directPublication = await owner.client.from('storefronts').update({ publication_status: 'live' }).eq('business_id', businessId);
const protectedState = await admin.from('businesses').select('lifecycle_status').eq('id', businessId).single();
const protectedPublication = await admin.from('storefronts').select('publication_status').eq('business_id', businessId).single();
check('Platform Owner cannot bypass lifecycle workflow fields', Boolean(directLifecycle.error) && protectedState.data?.lifecycle_status === 'setup', directLifecycle.error?.message ?? 'unexpected success');
check('Platform Owner cannot bypass publication workflow fields', Boolean(directPublication.error) && protectedPublication.data?.publication_status === 'unpublished', directPublication.error?.message ?? 'unexpected success');

console.log(`SUMMARY | pass=${checks.filter(Boolean).length} fail=${checks.filter((value) => !value).length}`);
