-- Fase 5: historial operativo inmutable, aplicado a Supabase 2026-12-04.
create table if not exists public.operaciones_historial (
 id uuid primary key default gen_random_uuid(),
 condominio_id uuid not null references public.condominios(id) on delete cascade,
 modulo text not null check(modulo in ('incidencias','tareas')),
 registro_id uuid not null,
 actor_id uuid,
 campo text not null check(campo in ('estado','prioridad','fecha_programada','responsable')),
 valor_anterior text,
 valor_nuevo text,
 created_at timestamptz not null default now()
);
create index if not exists operaciones_historial_condominio_registro_fecha_idx on public.operaciones_historial(condominio_id,modulo,registro_id,created_at desc);
alter table public.operaciones_historial enable row level security;
revoke all on public.operaciones_historial from public,anon,authenticated;
grant select on public.operaciones_historial to authenticated;
drop policy if exists operaciones_historial_select on public.operaciones_historial;
create policy operaciones_historial_select on public.operaciones_historial for select to authenticated
using (public.tiene_rol_condominio(condominio_id,array['super_admin','admin','junta','conserje','operador']::text[]));

create or replace function public.registrar_cambio_operacion()
returns trigger language plpgsql security definer set search_path=''
as $$
declare campo text; anterior text; nuevo text; responsable_anterior text; responsable_nuevo text;
begin
 if tg_op <> 'UPDATE' or new.condominio_id is distinct from old.condominio_id then return new; end if;
 if tg_table_name='incidencias' then
   responsable_anterior:=old.asignado_a;
   responsable_nuevo:=new.asignado_a;
 else
   responsable_anterior:=old.responsable;
   responsable_nuevo:=new.responsable;
 end if;
 for campo,anterior,nuevo in
  select 'estado'::text,old.estado::text,new.estado::text
  union all select 'prioridad',old.prioridad::text,new.prioridad::text
  union all select 'fecha_programada',old.fecha_programada::text,new.fecha_programada::text
  union all select 'responsable',responsable_anterior,responsable_nuevo
 loop
  if anterior is distinct from nuevo then
   insert into public.operaciones_historial(condominio_id,modulo,registro_id,actor_id,campo,valor_anterior,valor_nuevo)
   values(new.condominio_id,tg_table_name,new.id,(select auth.uid()),campo,anterior,nuevo);
  end if;
 end loop;
 return new;
end $$;
revoke all on function public.registrar_cambio_operacion() from public,anon,authenticated;
drop trigger if exists incidencias_historial_cambios on public.incidencias;
create trigger incidencias_historial_cambios after update on public.incidencias
 for each row execute function public.registrar_cambio_operacion();
drop trigger if exists tareas_historial_cambios on public.tareas;
create trigger tareas_historial_cambios after update on public.tareas
 for each row execute function public.registrar_cambio_operacion();
