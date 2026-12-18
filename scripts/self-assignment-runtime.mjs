import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';

const env = {};
for (const line of fs.readFileSync('.env.local', 'utf8').split('\n')) {
  const index = line.indexOf('=');
  if (index > 0) env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
}

const email = env.SELF_ASSIGNMENT_OWNER_EMAIL;
const password = env.SELF_ASSIGNMENT_OWNER_PASSWORD;
const slug = env.SELF_ASSIGNMENT_BUSINESS_SLUG || 'nass-org';

if (!email || !password) {
  console.log('BLOCKED | Set SELF_ASSIGNMENT_OWNER_EMAIL and SELF_ASSIGNMENT_OWNER_PASSWORD in the local environment to run this non-creating verification.');
  process.exit(2);
}

const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const checks = [];
function check(name, condition, detail = '') {
  checks.push(Boolean(condition));
  console.log(`${condition ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`);
}

const login = await client.auth.signInWithPassword({ email, password });
if (login.error || !login.data.user) {
  console.log(`BLOCKED | Owner authentication failed: ${login.error?.message || 'unknown error'}`);
  process.exit(2);
}

const owner = login.data.user;
const businessResult = await client.from('businesses').select('id, created_by, lifecycle_status').eq('slug', slug).maybeSingle();
if (businessResult.error || !businessResult.data) {
  console.log(`BLOCKED | Expected existing business '${slug}' was not found.`);
  process.exit(2);
}

const business = businessResult.data;
check('Target business is in a recoverable setup state', business.created_by === owner.id && ['draft', 'setup'].includes(business.lifecycle_status));

const before = await client.from('business_members').select('user_id, role, status').eq('business_id', business.id);
check('Existing memberships are readable before assignment', !before.error);
const invitedBefore = (before.data || []).filter((row) => row.user_id !== owner.id && row.status === 'invited');

const first = await client.rpc('assign_self_as_business_admin', { p_business_id: business.id });
check('Platform Owner self-assignment succeeds', !first.error && first.data?.membership_status === 'active', first.error?.message || '');

const second = await client.rpc('assign_self_as_business_admin', { p_business_id: business.id });
check('Self-assignment is idempotent', !second.error && second.data?.already_active === true, second.error?.message || '');

const membership = await client.from('business_members').select('user_id, role, status').eq('business_id', business.id);
const ownerMembership = (membership.data || []).find((row) => row.user_id === owner.id);
const invitedAfter = (membership.data || []).filter((row) => row.user_id !== owner.id && row.status === 'invited');
check('Owner receives only an active admin membership', ownerMembership?.role === 'admin' && ownerMembership?.status === 'active');
check('Existing invited admins remain unchanged', invitedAfter.length === invitedBefore.length);

const platformRole = await client.from('platform_members').select('role, disabled_at').eq('user_id', owner.id).maybeSingle();
check('Platform Owner role remains owner', platformRole.data?.role === 'owner' && platformRole.data?.disabled_at === null);

console.log(`SUMMARY | pass=${checks.filter(Boolean).length} fail=${checks.filter((value) => !value).length}`);
