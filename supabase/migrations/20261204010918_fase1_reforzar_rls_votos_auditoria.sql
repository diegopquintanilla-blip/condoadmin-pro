-- Fase 1 · 2026-12-04
-- Endurecimiento de RLS aplicado y validado en Supabase condoadmin-pro.
-- Mantener las restricciones de seguridad del lado de la base de datos.

drop policy if exists votos_insert on public.votos;
create policy votos_insert on public.votos
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and public.es_miembro_condominio(condominio_id)
  and exists (
    select 1 from public.votaciones v
    where v.id = votacion_id
      and v.condominio_id = votos.condominio_id
      and v.estado = 'abierta'
      and v.fecha_cierre > now()
  )
);

drop policy if exists auditoria_select_admin on public.auditoria;
create policy auditoria_select_admin on public.auditoria
for select to authenticated
using (
  condominio_id is not null
  and public.tiene_rol_condominio(condominio_id, array['super_admin','admin','junta']::text[])
);

drop policy if exists auditoria_insert_member on public.auditoria;
create policy auditoria_insert_member on public.auditoria
for insert to authenticated
with check (
  condominio_id is not null
  and user_id = (select auth.uid())
  and public.tiene_rol_condominio(condominio_id, array['super_admin','admin','junta']::text[])
);
