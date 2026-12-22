-- ============================================================================
-- ACTUALIZACIÓN: FOTO REAL DEL PERRITO (SUPABASE STORAGE)
-- Ejecuta este archivo en Supabase -> SQL Editor -> New query
-- (Seguro de correr aunque ya tengas las tablas y políticas creadas)
-- ============================================================================

-- 1. Columna para guardar la URL de la foto real del perrito
alter table public.profiles
  add column if not exists pet_photo_url text;

-- 2. Bucket público para fotos de perritos (máx. 5 MB, solo imágenes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-photos', 'pet-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 3. Políticas de seguridad: lectura pública, cada usuario solo toca su propia carpeta
drop policy if exists "Fotos de perritos visibles publicamente" on storage.objects;
drop policy if exists "Usuarios suben su foto de perrito" on storage.objects;
drop policy if exists "Usuarios actualizan su foto de perrito" on storage.objects;
drop policy if exists "Usuarios borran su foto de perrito" on storage.objects;

create policy "Fotos de perritos visibles publicamente"
  on storage.objects for select
  using (bucket_id = 'pet-photos');

create policy "Usuarios suben su foto de perrito"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuarios actualizan su foto de perrito"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuarios borran su foto de perrito"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
