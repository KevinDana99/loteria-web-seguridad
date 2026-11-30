create or replace function public.delete_number(rid uuid,num integer)
returns void
language plpgsql
security definer
set search_path=''
as $$
begin
  if not exists(select 1 from public.admins where id=auth.uid()) then
    raise exception 'Solo administrador';
  end if;

  delete from public.entries where raffle_id=rid and number=num;
  if not found then
    raise exception 'Número no encontrado';
  end if;
end
$$;

create or replace function public.delete_all_numbers(rid uuid)
returns void
language plpgsql
security definer
set search_path=''
as $$
begin
  if not exists(select 1 from public.admins where id=auth.uid()) then
    raise exception 'Solo administrador';
  end if;

  delete from public.entries where raffle_id=rid;
end
$$;

revoke execute on function public.delete_number(uuid,integer) from public;
revoke execute on function public.delete_all_numbers(uuid) from public;
grant execute on function public.delete_number(uuid,integer) to authenticated;
grant execute on function public.delete_all_numbers(uuid) to authenticated;

notify pgrst, 'reload schema';
