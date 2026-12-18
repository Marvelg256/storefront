import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';

const env = {};
for (const line of fs.readFileSync('.env.local', 'utf8').split('\n')) {
  const index = line.indexOf('=');
  if (index > 0) env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
}
const serverFetch = (input, init) => fetch(input, init);
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { global: { fetch: serverFetch }, auth: { persistSession: false } });
const publishable = (session) => createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, ...(session ? { accessToken: async () => session.access_token } : {}) } });
const checks = [];
const check = (name, condition, detail = '') => { checks.push(Boolean(condition)); console.log(`${condition ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`); };

async function createUser() {
  const email = `phase8-owner-${Date.now()}-${randomUUID().slice(0, 8)}@example.invalid`;
  const password = `Phase8-${randomUUID()}-Aa1!`;
  const response = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users`, { method: 'POST', headers: { apikey: env.SUPABASE_SECRET_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ email, password, email_confirm: true }) });
  const user = await response.json();
  const client = publishable();
  const login = await client.auth.signInWithPassword({ email, password });
  if (!response.ok || !user.id || login.error) throw new Error('controlled owner setup failed');
  return { id: user.id, client, session: login.data.session };
}

const owner = await createUser();
const slug = `phase8-self-${Date.now()}`;
const role = await admin.from('platform_members').insert({ user_id: owner.id, role: 'owner' });
check('Controlled owner role created', !role.error, role.error?.message ?? '');
const provision = await owner.client.rpc('provision_business', { p_slug: slug, p_name: 'Phase 8 Self Managed', p_industry: 'Retail', p_admin_user_id: null, p_admin_display_name: null, p_admin_email: null, p_whatsapp_number: null, p_manage_self: true });
check('Self-managed provisioning succeeds', !provision.error && provision.data?.membership_status === 'active', provision.error?.message ?? '');
const businessId = provision.data?.business_id;
const membership = await admin.from('business_members').select('user_id, role, status').eq('business_id', businessId).eq('user_id', owner.id).single();
check('Platform Owner receives only explicit active admin membership', !membership.error && membership.data.role === 'admin' && membership.data.status === 'active', membership.error?.message ?? '');
const platformRole = await admin.from('platform_members').select('role, disabled_at').eq('user_id', owner.id).single();
check('Platform Owner role remains separate and intact', !platformRole.error && platformRole.data.role === 'owner' && platformRole.data.disabled_at === null, platformRole.error?.message ?? '');
const dashboardBusiness = await owner.client.from('businesses').select('id').eq('id', businessId);
check('Self-managed owner can access dashboard business through membership', !dashboardBusiness.error && dashboardBusiness.data?.length === 1, dashboardBusiness.error?.message ?? '');
const unrelated = await owner.client.from('business_members').select('business_id').eq('user_id', owner.id).neq('business_id', businessId);
check('Self-management does not grant unrelated business memberships', !unrelated.error && unrelated.data?.length === 0, unrelated.error?.message ?? '');
const events = await admin.from('platform_events').select('action, metadata').eq('business_id', businessId).in('action', ['business_provisioned', 'platform_owner_assigned_as_business_admin']);
check('Provisioning and self-assignment are audited', !events.error && events.data?.some((event) => event.action === 'business_provisioned') && events.data?.some((event) => event.action === 'platform_owner_assigned_as_business_admin'), events.error?.message ?? '');
console.log(`SUMMARY | pass=${checks.filter(Boolean).length} fail=${checks.filter((value) => !value).length}`);
