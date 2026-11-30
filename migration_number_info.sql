create or replace function public.number_info(rid uuid,num integer)
returns jsonb
language sql
stable
security definer
set search_path=''
as $$
  select jsonb_build_object('name',e.name,'contact',e.contact)
  from public.entries e
  where e.raffle_id=rid and e.number=num
$$;

revoke execute on function public.number_info(uuid,integer) from public;
grant execute on function public.number_info(uuid,integer) to anon,authenticated;

notify pgrst, 'reload schema';
