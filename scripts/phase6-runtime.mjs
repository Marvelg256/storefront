import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';

const env = {};
for (const line of fs.readFileSync('.env.local', 'utf8').split(String.fromCharCode(10))) {
  const index = line.indexOf('=');
  if (index > 0) env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
}

const serverFetch = async (input, init) => { const headers = new Headers(init?.headers); if (env.SUPABASE_SECRET_KEY.startsWith('sb_secret_')) { if (headers.get('authorization')?.startsWith('Bearer sb_secret_')) headers.delete('authorization'); headers.set('user-agent', 'storefront-runtime-verifier/1.0'); } return fetch(input, { ...init, headers }); };
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { global: { fetch: serverFetch }, auth: { autoRefreshToken: false, persistSession: false } });
const publishable = (session) => createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { autoRefreshToken: false, persistSession: false, ...(session ? { persistSession: false } : {}) } });
const checks = [];

function clientBundleContainsSecret() {
  if (!env.SUPABASE_SECRET_KEY) return false;
  const root = '.next/static';
  if (!fs.existsSync(root)) return false;
  const files = [];
  const walk = (directory) => { for (const entry of fs.readdirSync(directory, { withFileTypes: true })) { const path = `${directory}/${entry.name}`; if (entry.isDirectory()) walk(path); else files.push(path); } };
  walk(root);
  return files.some((file) => fs.readFileSync(file, 'utf8').includes(env.SUPABASE_SECRET_KEY));
}

function check(name, condition, detail = '') {
  checks.push({ name, pass: Boolean(condition), detail });
  console.log(`${condition ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`);
}

async function createTestUser(label) {
  const email = `phase6-${label}-${Date.now()}-${randomUUID().slice(0, 8)}@example.invalid`;
  const password = `Phase6-${randomUUID()}-Aa1!`;
  let response;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try { response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users`, { method: 'POST', headers: { apikey: env.SUPABASE_SECRET_KEY, 'user-agent': 'storefront-runtime-verifier/1.0', 'content-type': 'application/json' }, body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { display_name: `Phase 6 ${label}` } }) }); break; } catch (error) { if (attempt === 2) throw error; }
  }
  const data = await response.json();
  if (!response.ok || !data.id) throw new Error(`Unable to create ${label} test user: HTTP ${response.status}`);
  const client = publishable();
  const login = await client.auth.signInWithPassword({ email, password });
  if (login.error) throw new Error(`Unable to authenticate ${label}: ${login.error.message}`);
  return { id: data.id, email, client };
}

async function expectNoRows(client, table, column, value, name) {
  const { data, error } = await client.from(table).select('*').eq(column, value);
  check(name, !error && (data?.length ?? 0) === 0, error?.message ?? `${data?.length ?? 0} rows returned`);
}

async function main() {
  console.log(`STEP create-users url-host=${new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname} url-length=${env.NEXT_PUBLIC_SUPABASE_URL.length}`);
  const health = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, 'user-agent': 'storefront-runtime-verifier/1.0' } });
  console.log(`STEP rest-health status=${health.status}`);
  const owner = await createTestUser('owner');
  const adminA = await createTestUser('admin-a');
  const adminB = await createTestUser('admin-b');
  console.log('STEP assign-owner');
  const { error: ownerRoleError } = await admin.from('platform_members').insert({ user_id: owner.id, role: 'owner' });
  check('Platform Owner role created', !ownerRoleError, ownerRoleError?.message ?? '');
  const ownerClient = owner.client;

  const provision = async (label, slug, adminUser) => {
    const { data, error } = await ownerClient.rpc('provision_business', { p_slug: slug, p_name: `Phase 6 ${label}`, p_industry: 'Verification', p_admin_user_id: adminUser.id, p_admin_display_name: `Phase 6 ${label} Admin`, p_admin_email: adminUser.email, p_whatsapp_number: '15555550100' });
    if (error || !data?.business_id) throw new Error(`Provision ${label} failed: ${error?.message ?? 'missing business'}`);
    return data.business_id;
  };
  console.log('STEP provision');
  const businessA = await provision('Business A', `phase6-a-${Date.now()}`, adminA);
  const businessB = await provision('Business B', `phase6-b-${Date.now()}`, adminB);
  const businessC = await provision('Existing User Business', `phase6-existing-${Date.now()}`, adminA);
  const businessIds = [businessA, businessB, businessC];

  const authUsers = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const adminAAccounts = (authUsers.data?.users ?? []).filter((user) => user.id === adminA.id);
  check('Existing-user invitation does not duplicate Auth account', !authUsers.error && adminAAccounts.length === 1, authUsers.error?.message ?? '');
  const existingMemberships = await admin.from('business_members').select('business_id, status').eq('user_id', adminA.id).in('business_id', [businessA, businessC]);
  check('Existing-user invitation preserves unrelated membership', !existingMemberships.error && existingMemberships.data?.some((row) => row.business_id === businessA && row.status === 'invited') && existingMemberships.data?.some((row) => row.business_id === businessC && row.status === 'invited'), existingMemberships.error?.message ?? '');

  const businesses = await admin.from('businesses').select('id, lifecycle_status, created_by').in('id', businessIds);
  check('Provisioned businesses exist in setup', !businesses.error && businesses.data?.every((row) => row.lifecycle_status === 'setup' && row.created_by === owner.id), businesses.error?.message ?? '');
  const storefronts = await admin.from('storefronts').select('business_id, publication_status').in('business_id', businessIds);
  check('Provisioned storefronts are unpublished', !storefronts.error && storefronts.data?.every((row) => row.publication_status === 'unpublished'), storefronts.error?.message ?? '');
  const settings = await admin.from('business_settings').select('business_id').in('business_id', businessIds);
  check('Provisioned settings exist', !settings.error && settings.data?.length === 3, settings.error?.message ?? '');
  const memberships = await admin.from('business_members').select('business_id, user_id, status').in('business_id', businessIds);
  check('Admin memberships start invited', !memberships.error && memberships.data?.every((row) => row.status === 'invited'), memberships.error?.message ?? '');
  const provisionEvents = await admin.from('platform_events').select('business_id, actor_user_id, action').in('business_id', businessIds).eq('action', 'business_provisioned');
  check('Provision audit events identify owner', !provisionEvents.error && provisionEvents.data?.every((row) => row.actor_user_id === owner.id), provisionEvents.error?.message ?? '');
  const provisionNotifications = await admin.from('notifications').select('business_id, recipient_user_id').in('business_id', businessIds);
  check('Provision notifications exist for invited admins', !provisionNotifications.error && provisionNotifications.data?.length >= 2, provisionNotifications.error?.message ?? '');

  const acceptedA = await adminA.client.rpc('accept_business_membership', { p_business_id: businessA });
  const acceptedB = await adminB.client.rpc('accept_business_membership', { p_business_id: businessB });
  const acceptedC = await adminA.client.rpc('accept_business_membership', { p_business_id: businessC });
  check('Invitation acceptance activates memberships', !acceptedA.error && acceptedA.data?.accepted && !acceptedB.error && acceptedB.data?.accepted && !acceptedC.error && acceptedC.data?.accepted, acceptedA.error?.message ?? acceptedB.error?.message ?? acceptedC.error?.message ?? '');
  const adminCAccess = await adminA.client.from('businesses').select('id').eq('id', businessC);
  check('Existing user reaches intended second business', !adminCAccess.error && adminCAccess.data?.length === 1, adminCAccess.error?.message ?? '');

  const draftA = await adminA.client.from('storefront_content').select('business_id, draft_content, schema_version').eq('business_id', businessA).single();
  const draftBFromA = await adminA.client.from('storefront_content').select('business_id').eq('business_id', businessB);
  const draftB = await adminB.client.from('storefront_content').select('business_id, draft_content, schema_version').eq('business_id', businessB).single();
  check('Storefront draft content is initialized and tenant-isolated', !draftA.error && !draftB.error && draftA.data.business_id === businessA && draftB.data.business_id === businessB && !draftBFromA.error && draftBFromA.data.length === 0, draftA.error?.message ?? draftB.error?.message ?? '');

  const aBusinesses = await adminA.client.from('businesses').select('id').in('id', businessIds);
  const bBusinesses = await adminB.client.from('businesses').select('id').in('id', businessIds);
  check('Admin A reads only its authorized businesses', !aBusinesses.error && aBusinesses.data?.length === 2 && aBusinesses.data.every((row) => [businessA, businessC].includes(row.id)), aBusinesses.error?.message ?? '');
  check('Admin B reads only Business B', !bBusinesses.error && bBusinesses.data?.length === 1 && bBusinesses.data[0].id === businessB, bBusinesses.error?.message ?? '');
  await expectNoRows(adminA.client, 'business_settings', 'business_id', businessB, 'Admin A cannot read Business B settings');
  await expectNoRows(adminB.client, 'business_settings', 'business_id', businessA, 'Admin B cannot read Business A settings');

  const categoryA = await adminA.client.from('categories').insert({ business_id: businessA, slug: 'phase-six', name: 'Phase Six', sort_order: 1, is_visible: true }).select('id').single();
  const hiddenCategoryA = await adminA.client.from('categories').insert({ business_id: businessA, slug: 'hidden-phase-six', name: 'Hidden Phase Six', sort_order: 2, is_visible: false }).select('id').single();
  const categoryB = await adminB.client.from('categories').insert({ business_id: businessB, slug: 'phase-six', name: 'Phase Six', sort_order: 1, is_visible: true }).select('id').single();
  check('Admins create categories only in own business', !categoryA.error && !categoryB.error, categoryA.error?.message ?? categoryB.error?.message ?? '');
  const crossCategory = await adminA.client.from('categories').insert({ business_id: businessB, slug: 'cross-owned', name: 'Cross Owned' });
  check('Admin A cannot create Business B category', Boolean(crossCategory.error), crossCategory.error?.message ?? 'unexpected success');
  const productA = await adminA.client.from('products').insert({ business_id: businessA, category_id: categoryA.data.id, slug: 'phase-product', name: 'Phase Product', description: 'Runtime test product', price: 10, currency_code: 'USD', stock_status: 'in_stock', is_visible: true }).select('id').single();
  const hiddenProductA = await adminA.client.from('products').insert({ business_id: businessA, category_id: hiddenCategoryA.data.id, slug: 'hidden-phase-product', name: 'Hidden Phase Product', description: 'Runtime hidden product', price: 11, currency_code: 'USD', stock_status: 'in_stock', is_visible: false }).select('id').single();
  const productB = await adminB.client.from('products').insert({ business_id: businessB, category_id: categoryB.data.id, slug: 'phase-product', name: 'Phase Product', description: 'Runtime test product', price: 20, currency_code: 'USD', stock_status: 'in_stock', is_visible: true }).select('id').single();
  check('Admins create products only in own business', !productA.error && !productB.error, productA.error?.message ?? productB.error?.message ?? '');
  const crossProduct = await adminA.client.from('products').insert({ business_id: businessB, category_id: categoryB.data.id, slug: 'cross-product', name: 'Cross Product', price: 1, currency_code: 'USD' });
  check('Admin A cannot create Business B product', Boolean(crossProduct.error), crossProduct.error?.message ?? 'unexpected success');
  const unauthorizedRpc = await adminB.client.rpc('submit_business_for_approval', { p_business_id: businessA });
  check('Unauthorized admin cannot invoke Business A submission RPC', Boolean(unauthorizedRpc.error), unauthorizedRpc.error?.message ?? 'unexpected success');
  await expectNoRows(adminA.client, 'approval_submissions', 'business_id', businessB, 'Admin A cannot read Business B approvals');
  await expectNoRows(adminA.client, 'notifications', 'recipient_user_id', adminB.id, 'Admin A cannot read Admin B notifications');

  const forbiddenBusinessUpdate = await adminA.client.from('businesses').update({ lifecycle_status: 'approved' }).eq('id', businessA);
  check('Admin cannot set lifecycle approved directly', Boolean(forbiddenBusinessUpdate.error), forbiddenBusinessUpdate.error?.message ?? 'unexpected success');
  const forbiddenPublish = await adminA.client.from('storefronts').update({ publication_status: 'live', published_content_version: 1 }).eq('business_id', businessA);
  const forbiddenPublishState = await admin.from('storefronts').select('publication_status').eq('business_id', businessA).single();
  check('Admin cannot publish storefront directly', Boolean(forbiddenPublish.error) || forbiddenPublishState.data?.publication_status === 'unpublished', forbiddenPublish.error?.message ?? 'state unchanged');

  const logoPath = `businesses/${businessA}/branding/logo-${randomUUID()}.webp`;
  const productPath = `businesses/${businessA}/products/${productA.data.id}/${randomUUID()}.webp`;
  const badPath = `businesses/${businessB}/branding/illegal-${randomUUID()}.webp`;
  const logoUpload = await adminA.client.storage.from('storefront-assets').upload(logoPath, new Blob(['phase6-logo'], { type: 'image/webp' }), { contentType: 'image/webp' });
  const productUpload = await adminA.client.storage.from('storefront-assets').upload(productPath, new Blob(['phase6-product'], { type: 'image/webp' }), { contentType: 'image/webp' });
  const badUpload = await adminA.client.storage.from('storefront-assets').upload(badPath, new Blob(['bad'], { type: 'image/webp' }), { contentType: 'image/webp' });
  check('Admin A uploads own assets', !logoUpload.error && !productUpload.error, logoUpload.error?.message ?? productUpload.error?.message ?? '');
  check('Admin A cannot upload Business B asset', Boolean(badUpload.error), badUpload.error?.message ?? 'unexpected success');
  const bLogoPath = `businesses/${businessB}/branding/logo-${randomUUID()}.webp`;
  const bLogoUpload = await adminB.client.storage.from('storefront-assets').upload(bLogoPath, new Blob(['phase6-logo-b'], { type: 'image/webp' }), { contentType: 'image/webp' });
  const reverseBadUpload = await adminB.client.storage.from('storefront-assets').upload(logoPath, new Blob(['bad-b'], { type: 'image/webp' }), { contentType: 'image/webp' });
  check('Admin B uploads own asset and cannot upload Business A asset', !bLogoUpload.error && Boolean(reverseBadUpload.error), bLogoUpload.error?.message ?? reverseBadUpload.error?.message ?? '');
  const updateAsset = await adminA.client.storage.from('storefront-assets').update(logoPath, new Blob(['phase6-logo-updated'], { type: 'image/webp' }), { contentType: 'image/webp' });
  const deleteAsset = await adminA.client.storage.from('storefront-assets').remove([productPath]);
  check('Admin A can update/delete own storage assets', !updateAsset.error && !deleteAsset.error, [updateAsset.error && `update: ${updateAsset.error.message}`, deleteAsset.error && `delete: ${deleteAsset.error.message}`].filter(Boolean).join('; ') || '');
  const imageRow = await adminA.client.from('product_images').insert({ business_id: businessA, product_id: productA.data.id, storage_path: productPath, alt_text: 'Phase 6' }).select('id').single();
  check('Admin A registers own product image', !imageRow.error, imageRow.error?.message ?? '');
  const settingUpdate = await adminA.client.from('business_settings').update({ description: 'Phase 6 approved storefront', logo_path: logoPath, whatsapp_number: '15555550100', public_email: 'store@example.invalid' }).eq('business_id', businessA);
  check('Admin A updates own settings', !settingUpdate.error, settingUpdate.error?.message ?? '');

  const submit = await adminA.client.rpc('submit_business_for_approval', { p_business_id: businessA });
  check('Business Admin submits approval', !submit.error && Boolean(submit.data?.submission_id), submit.error?.message ?? '');
  const pending = await admin.from('approval_submissions').select('id, business_id, submitted_by, content_version, revision_id, status').eq('business_id', businessA).eq('status', 'pending').single();
  const pendingBusiness = await admin.from('businesses').select('lifecycle_status, content_version').eq('id', businessA).single();
  const pendingStorefront = await admin.from('storefronts').select('publication_status').eq('business_id', businessA).single();
  const pendingRevision = await admin.from('storefront_revisions').select('id, business_id, content_version, template_key, template_version').eq('id', pending.data?.revision_id).single();
  check('Submission captures an exact immutable revision', !pending.error && !pendingRevision.error && pending.data.submitted_by === adminA.id && pending.data.revision_id === pendingRevision.data.id && pendingRevision.data.business_id === businessA && pendingRevision.data.content_version === pending.data.content_version && pendingRevision.data.template_key === 'editorial' && pendingRevision.data.template_version === 1 && pendingBusiness.data.lifecycle_status === 'pending_approval' && pendingStorefront.data.publication_status === 'unpublished', pending.error?.message ?? pendingRevision.error?.message ?? '');
  const ownerSubmissionNotification = await admin.from('notifications').select('id').eq('recipient_user_id', owner.id).eq('business_id', businessA).eq('title', 'Storefront submitted for approval');
  check('Platform Owner receives submission notification', !ownerSubmissionNotification.error && ownerSubmissionNotification.data?.length > 0, ownerSubmissionNotification.error?.message ?? '');

  const businessSlug = await admin.from('businesses').select('slug').eq('id', businessA).single();
  const anon = publishable();
  const approval = await ownerClient.rpc('approve_business_submission', { p_submission_id: pending.data.id });
  const approved = await admin.from('businesses').select('lifecycle_status, approved_at').eq('id', businessA).single();
  const live = await admin.from('storefronts').select('publication_status, published_content_version, published_revision_id, published_at').eq('business_id', businessA).single();
  const approvedSubmission = await admin.from('approval_submissions').select('status, content_version').eq('id', pending.data.id).single();
  const publishedRevision = await admin.from('storefront_revisions').select('id, content_version').eq('id', live.data?.published_revision_id).single();
  const anonymousRevisions = await anon.from('storefront_revisions').select('id').eq('business_id', businessA);
  const anonymousPublishedRevision = await anon.rpc('get_public_storefront_revision', { p_slug: businessSlug.data?.slug });
  check('Platform Owner approval publishes the submitted revision atomically', !approval.error && approved.data.lifecycle_status === 'approved' && live.data.publication_status === 'live' && live.data.published_content_version === approvedSubmission.data.content_version && live.data.published_revision_id === pending.data.revision_id && !publishedRevision.error && publishedRevision.data.content_version === approvedSubmission.data.content_version && approvedSubmission.data.status === 'approved' && approved.data.approved_at && live.data.published_at, approval.error?.message ?? approved.error?.message ?? live.error?.message ?? approvedSubmission.error?.message ?? publishedRevision.error?.message ?? '');
  check('Anonymous cannot read revision table but can read published revision projection', !anonymousRevisions.error && anonymousRevisions.data.length === 0 && !anonymousPublishedRevision.error && anonymousPublishedRevision.data?.length === 1 && anonymousPublishedRevision.data[0].content_version === live.data.published_content_version, anonymousRevisions.error?.message ?? anonymousPublishedRevision.error?.message ?? '');
  const clientRevisionInsert = await adminA.client.from('storefront_revisions').insert({ business_id: businessA, content_version: 999999, template_key: 'unknown', template_version: 1, content_document: {}, theme_document: {}, created_by: adminA.id });
  check('Business Admin cannot create arbitrary template revisions', Boolean(clientRevisionInsert.error), clientRevisionInsert.error?.message ?? 'unexpected success');
  const adminApprovalNotice = await admin.from('notifications').select('id').eq('recipient_user_id', adminA.id).eq('business_id', businessA).eq('title', 'Storefront approved');
  check('Business Admin receives approval notification', !adminApprovalNotice.error && adminApprovalNotice.data?.length > 0, adminApprovalNotice.error?.message ?? '');

  const publicLiveCorrect = await anon.rpc('get_public_storefront_business', { p_slug: businessSlug.data.slug });
  check('Approved live storefront is public', !publicLiveCorrect.error && publicLiveCorrect.data?.length === 1 && publicLiveCorrect.data[0].id === businessA, publicLiveCorrect.error?.message ?? '');
  const publicPrivate = await anon.from('businesses').select('id, created_by').eq('id', businessA);
  check('Anonymous cannot query private businesses table', !publicPrivate.error && (publicPrivate.data?.length ?? 0) === 0, publicPrivate.error?.message ?? `${publicPrivate.data?.length ?? 0} rows returned`);
  const publicProducts = await anon.from('products').select('id').eq('business_id', businessA);
  const publicCategories = await anon.from('categories').select('id').eq('business_id', businessA);
  const publicLiveAsset = await anon.storage.from('storefront-assets').createSignedUrl(logoPath, 60);
  const privateAsset = await anon.storage.from('storefront-assets').createSignedUrl(bLogoPath, 60);
  check('Anonymous can read live public products only', !publicProducts.error && publicProducts.data?.some((row) => row.id === productA.data.id) && !publicProducts.data?.some((row) => row.id === hiddenProductA.data.id), publicProducts.error?.message ?? '');
  check('Anonymous sees only visible live categories', !publicCategories.error && publicCategories.data?.some((row) => row.id === categoryA.data.id) && !publicCategories.data?.some((row) => row.id === hiddenCategoryA.data.id), publicCategories.error?.message ?? '');
  check('Live asset is publicly deliverable and setup asset is denied', !publicLiveAsset.error && Boolean(publicLiveAsset.data?.signedUrl) && Boolean(privateAsset.error), publicLiveAsset.error?.message ?? privateAsset.error?.message ?? '');

  const postPublishEdit = await adminA.client.from('business_settings').update({ tagline: 'Changed after publication' }).eq('business_id', businessA);
  const afterEditBusiness = await admin.from('businesses').select('lifecycle_status, content_version').eq('id', businessA).single();
  const afterEditStorefront = await admin.from('storefronts').select('publication_status, published_content_version').eq('business_id', businessA).single();
  check('Published edit returns business to setup and unpublishes', !postPublishEdit.error && afterEditBusiness.data.lifecycle_status === 'setup' && afterEditStorefront.data.publication_status === 'unpublished' && afterEditBusiness.data.content_version > afterEditStorefront.data.published_content_version, postPublishEdit.error?.message ?? '');

  const resubmit = await adminA.client.rpc('submit_business_for_approval', { p_business_id: businessA });
  const secondPending = await admin.from('approval_submissions').select('id').eq('business_id', businessA).eq('status', 'pending').single();
  const request = await ownerClient.rpc('request_business_changes', { p_submission_id: secondPending.data.id, p_change_request: 'Please add a clearer public description.' });
  const requested = await admin.from('approval_submissions').select('status, change_request').eq('id', secondPending.data.id).single();
  const requestedBusiness = await admin.from('businesses').select('lifecycle_status').eq('id', businessA).single();
  check('Request Changes persists note and returns setup', !resubmit.error && !request.error && requested.data.status === 'changes_requested' && requested.data.change_request.includes('clearer') && requestedBusiness.data.lifecycle_status === 'setup', request.error?.message ?? requested.error?.message ?? '');
  const changesNotice = await admin.from('notifications').select('id').eq('recipient_user_id', adminA.id).eq('business_id', businessA).eq('title', 'Changes requested');
  check('Business Admin receives changes notification', !changesNotice.error && changesNotice.data?.length > 0, changesNotice.error?.message ?? '');

  const resubmit2 = await adminA.client.rpc('submit_business_for_approval', { p_business_id: businessA });
  const thirdPending = await admin.from('approval_submissions').select('id').eq('business_id', businessA).eq('status', 'pending').single();
  const approval2 = await ownerClient.rpc('approve_business_submission', { p_submission_id: thirdPending.data.id });
  const suspend = await ownerClient.rpc('suspend_business', { p_business_id: businessA, p_reason: 'Phase 6 suspension test.' });
  const suspended = await admin.from('businesses').select('lifecycle_status').eq('id', businessA).single();
  const suspendedStorefront = await admin.from('storefronts').select('publication_status').eq('business_id', businessA).single();
  const publicSuspended = await anon.rpc('get_public_storefront_business', { p_slug: businessSlug.data.slug });
  check('Suspension immediately removes public eligibility', !resubmit2.error && !approval2.error && !suspend.error && suspended.data.lifecycle_status === 'suspended' && suspendedStorefront.data.publication_status === 'unpublished' && publicSuspended.data?.length === 0, suspend.error?.message ?? '');
  const reactivate = await ownerClient.rpc('reactivate_business', { p_business_id: businessA });
  const reactivated = await admin.from('businesses').select('lifecycle_status').eq('id', businessA).single();
  const reactivatedStorefront = await admin.from('storefronts').select('publication_status').eq('business_id', businessA).single();
  check('Matching published version reactivates live', !reactivate.error && reactivated.data.lifecycle_status === 'approved' && reactivatedStorefront.data.publication_status === 'live', reactivate.error?.message ?? '');

  const suspendChanged = await ownerClient.rpc('suspend_business', { p_business_id: businessA, p_reason: 'Changed-version reactivation test.' });
  const ownerEditWhileSuspended = await ownerClient.from('business_settings').update({ tagline: 'Platform content version change' }).eq('business_id', businessA);
  const changedReactivate = await ownerClient.rpc('reactivate_business', { p_business_id: businessA });
  const changedState = await admin.from('businesses').select('lifecycle_status, content_version').eq('id', businessA).single();
  const changedPublication = await admin.from('storefronts').select('publication_status, published_content_version').eq('business_id', businessA).single();
  check('Changed content cannot silently republish on reactivation', !suspendChanged.error && !ownerEditWhileSuspended.error && !changedReactivate.error && changedState.data.lifecycle_status === 'setup' && changedPublication.data.publication_status === 'unpublished' && changedState.data.content_version !== changedPublication.data.published_content_version, changedReactivate.error?.message ?? '');

  check('Secret key absent from client bundle', !clientBundleContainsSecret(), 'no secret-key value found under .next/static');

  const auditBefore = await admin.from('platform_events').select('id, action').eq('business_id', businessA);
  const revisionBefore = await admin.from('storefront_revisions').select('id, content_document, theme_document').eq('id', pending.data?.revision_id).single();
  const revisionUpdate = await ownerClient.from('storefront_revisions').update({ content_document: { tampered: true } }).eq('id', pending.data?.revision_id);
  const revisionDelete = await ownerClient.from('storefront_revisions').delete().eq('id', pending.data?.revision_id);
  const revisionAfter = await admin.from('storefront_revisions').select('id, content_document, theme_document').eq('id', pending.data?.revision_id).single();
  check('Storefront revisions are immutable', !revisionUpdate.error && !revisionDelete.error && JSON.stringify(revisionBefore.data) === JSON.stringify(revisionAfter.data), 'revision state unchanged');
  const auditUpdate = await ownerClient.from('platform_events').update({ action: 'tampered' }).eq('business_id', businessA);
  const auditDelete = await ownerClient.from('platform_events').delete().eq('business_id', businessA);
  const auditAfterOwner = await admin.from('platform_events').select('id, action').eq('business_id', businessA);
  check('Audit events cannot be modified or deleted', !auditUpdate.error && !auditDelete.error && JSON.stringify(auditBefore.data) === JSON.stringify(auditAfterOwner.data), 'audit state unchanged under RLS/immutability');
  const adminAuditDelete = await adminA.client.from('platform_events').delete().eq('business_id', businessA);
  const auditAfterAdmin = await admin.from('platform_events').select('id').eq('business_id', businessA);
  check('Business Admin cannot delete audit events', !adminAuditDelete.error && auditAfterAdmin.data?.length === auditBefore.data?.length, 'audit state unchanged under RLS');
  const publicEvents = await anon.from('platform_events').select('id').eq('business_id', businessA);
  check('Anonymous cannot read audit events', !publicEvents.error && (publicEvents.data?.length ?? 0) === 0, publicEvents.error?.message ?? '');
}

try {
  await main();
} catch (error) {
  console.log(`HARNESS_ERROR | ${error instanceof Error ? `${error.message}${error.cause?.message ? ` | ${error.cause.message}` : ''}` : 'unknown error'}`);
} finally {
  console.log('CLEANUP | Test records preserved; immutable audit history prevents safe cascade deletion. Use a disposable verification project for a clean rerun.');
  const failures = checks.filter((item) => !item.pass).length;
  console.log(`SUMMARY | pass=${checks.length - failures} fail=${failures}`);
}
