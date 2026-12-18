-- The new provisioning signature supersedes the original seven-argument
-- overload. Keeping both makes PostgREST RPC resolution ambiguous because the
-- new self-management flag has a default.
revoke execute on function public.provision_business(text, text, text, uuid, text, text, text) from public;
drop function if exists public.provision_business(text, text, text, uuid, text, text, text);
grant execute on function public.provision_business(text, text, text, uuid, text, text, text, boolean) to authenticated;
