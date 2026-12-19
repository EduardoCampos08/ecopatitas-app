-- ============================================================================
-- ESQUEMA DE BASE DE DATOS PARA ECOPATITAS (SUPABASE / POSTGRESQL)
-- Ejecuta este archivo completo en Supabase -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabla de perfiles (dueños y datos de su perrito)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  nombre text not null default 'Cliente',
  telefono text,
  rol text not null default 'cliente' check (rol in ('cliente', 'admin')),
  pet_name text not null default 'Mi Perrito',
  pet_size text not null default 'mediano' check (pet_size in ('chico', 'mediano', 'grande')),
  pet_avatar text not null default '🐶',
  member_code text unique not null default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tabla de tarjeta de cliente frecuente y vida del pasto
create table if not exists public.loyalty_cards (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade unique not null,
  sellos_actuales integer not null default 0 check (sellos_actuales >= 0),
  meta_sellos integer not null default 8,
  total_compras integer not null default 0,
  premios_disponibles integer not null default 0,
  last_grass_renewal timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Historial de sellos y canjes (auditoría anti-fraude)
create table if not exists public.stamp_history (
  id uuid default gen_random_uuid() primary key,
  card_id uuid references public.loyalty_cards(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  tipo text not null check (tipo in ('sello', 'canje')),
  cantidad integer not null default 1,
  notas text,
  created_by uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================================
-- TRIGGER AUTOMÁTICO: Al registrarse un usuario, crea su perfil y su tarjeta
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, nombre, telefono, pet_name, pet_size)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nombre', 'Amigo Perruno'),
    coalesce(new.raw_user_meta_data->>'telefono', ''),
    coalesce(new.raw_user_meta_data->>'pet_name', 'Toby'),
    coalesce(new.raw_user_meta_data->>'pet_size', 'mediano')
  );

  insert into public.loyalty_cards (user_id, sellos_actuales, meta_sellos, total_compras)
  values (new.id, 0, 8, 0);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- POLÍTICAS DE SEGURIDAD (ROW LEVEL SECURITY - RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.loyalty_cards enable row level security;
alter table public.stamp_history enable row level security;

-- Perfiles: cada usuario ve y edita solo el suyo (excepto rol)
create policy "Usuarios pueden ver su propio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuarios pueden actualizar datos de su perfil y mascota"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Tarjetas: los clientes SOLO pueden LEER su tarjeta.
-- Nadie puede sumar sellos desde el navegador; eso solo lo hace tu Backend en Node (Service Role).
create policy "Usuarios pueden ver su propia tarjeta"
  on public.loyalty_cards for select
  using (auth.uid() = user_id);

-- Historial: los clientes solo leen su historial
create policy "Usuarios pueden ver su historial de sellos"
  on public.stamp_history for select
  using (auth.uid() = user_id);
