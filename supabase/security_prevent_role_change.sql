-- ============================================================================
-- SEGURIDAD: EVITAR QUE UN USUARIO SE CAMBIE SU PROPIO ROL A ADMIN
-- Ejecuta este archivo en Supabase -> SQL Editor -> New query
-- (Seguro de correr aunque ya exista el trigger)
-- ============================================================================

create or replace function public.prevent_role_change()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.rol is distinct from old.rol then
    -- Solo permite cambios de rol desde el backend (service_role) o SQL Editor de Supabase
    if coalesce(auth.role(), 'sql_editor') not in ('service_role', 'sql_editor') then
      raise exception 'No tienes permiso para modificar el rol de usuario.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_change on public.profiles;
create trigger trg_prevent_role_change
  before update on public.profiles
  for each row execute procedure public.prevent_role_change();
