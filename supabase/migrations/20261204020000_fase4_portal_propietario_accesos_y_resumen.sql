-- Fase 4: acceso delegado por administrador y proyección segura para propietario
create table if not exists public.propietario_portal_accesos (
 propietario_id uuid not null references public.propietarios(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 activo boolean not null default true,
 creado_por uuid references auth.users(id),
 created_at timestamptz not null default now(),
 primary key(propietario_id,user_id)
);
alter table public.propietario_portal_accesos enable row level security;
revoke all on public.propietario_portal_accesos from public,anon,authenticated;
grant select on public.propietario_portal_accesos to authenticated;
drop policy if exists propietario_portal_accesos_mios on public.propietario_portal_accesos;
create policy propietario_portal_accesos_mios on public.propietario_portal_accesos for select to authenticated using (user_id=(select auth.uid()) and activo=true);
create index if not exists propietario_portal_accesos_usuario on public.propietario_portal_accesos(user_id) where activo=true;

CREATE OR REPLACE FUNCTION public.portal_propietario_resumen()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=(select auth.uid());
declare v_result jsonb;
begin
  if v_user is null then
    raise exception using errcode='42501',message='SIN_SESION';
  end if;
  -- Valida cada solicitud contra Auth para revocar enlaces al cambiar correo, estado o titular.
  with autorizadas as (
    select distinct p.condominio_id,p.inmueble_id,i.codigo as unidad,
      c.nombre as condominio,p.full_name as propietario
    from public.propietario_portal_accesos a
    join public.propietarios p on p.id=a.propietario_id
    join public.inmuebles i on i.id=p.inmueble_id and i.condominio_id=p.condominio_id
    join public.condominios c on c.id=p.condominio_id
    join auth.users u on u.id=a.user_id
    where a.user_id=v_user and a.activo
      and p.estado::text='activo' and i.estado::text='activo'
      and u.email_confirmed_at is not null and u.is_anonymous is not true
      and nullif(btrim(p.email),'') is not null
      and lower(btrim(p.email))=lower(btrim(u.email))
  ), saldos as (
    select r.id,r.condominio_id,r.inmueble_id,r.codigo,r.periodo,r.fecha_vencimiento,
      r.total,r.pagado,r.saldo,r.estado,r.created_at
    from public.finanzas_saldos_recibos r
    join autorizadas a on a.inmueble_id=r.inmueble_id and a.condominio_id=r.condominio_id
    where r.estado::text <> 'anulado'
  )
  select pg_catalog.jsonb_build_object(
    'unidades',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
       'condominio_id',condominio_id,'inmueble_id',inmueble_id,'condominio',condominio,
       'unidad',unidad,'propietario',propietario) order by condominio,unidad)
      from autorizadas),'[]'::jsonb),
    'saldo_pendiente',coalesce((select sum(greatest(saldo,0)) from saldos),0),
    'recibos',coalesce((select pg_catalog.jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id desc)
      from (select id,condominio_id,inmueble_id,codigo,periodo,fecha_vencimiento,
       total,pagado,saldo,estado::text as estado,created_at
       from saldos order by created_at desc,id desc limit 50) q),'[]'::jsonb),
    'pagos',coalesce((select pg_catalog.jsonb_agg(to_jsonb(q) order by q.fecha_pago desc nulls last,q.id desc)
      from (
        select p.id,p.recibo_id,p.fecha_pago,p.monto,p.estado::text as estado,
         r.codigo as recibo_codigo
        from public.pagos p join saldos r on r.id=p.recibo_id and r.condominio_id=p.condominio_id
        order by p.fecha_pago desc nulls last,p.id desc limit 50
      ) q),'[]'::jsonb),
    'comunicados',coalesce((select pg_catalog.jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id desc)
      from (
        select distinct co.id,co.condominio_id,co.titulo,co.contenido,co.created_at
        from public.comunicados co join autorizadas a on a.condominio_id=co.condominio_id
        where co.enviado=true and co.destinatario_tipo in ('todos','propietarios')
        order by co.created_at desc,co.id desc limit 20
      ) q),'[]'::jsonb)
  ) into v_result;
  return v_result;
end
$function$;


CREATE OR REPLACE FUNCTION public.portal_vincular_propietario(p_propietario uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_prop public.propietarios%rowtype;
  v_target uuid;
begin
  if (select auth.uid()) is null then
    raise exception using errcode='42501',message='SIN_SESION';
  end if;
  select * into v_prop from public.propietarios where id=p_propietario;
  if not found or v_prop.estado::text <> 'activo' or v_prop.inmueble_id is null then
    raise exception using errcode='22023',message='PROPIETARIO_NO_APTO';
  end if;
  if not public.tiene_rol_condominio(v_prop.condominio_id,array['super_admin','admin']::text[]) then
    raise exception using errcode='42501',message='SIN_PERMISOS_VINCULACION';
  end if;
  if nullif(btrim(v_prop.email),'') is null then
    raise exception using errcode='22023',message='CORREO_PROPIETARIO_REQUERIDO';
  end if;
  select id into v_target from auth.users
  where lower(btrim(email))=lower(btrim(v_prop.email))
    and email_confirmed_at is not null
    and is_anonymous is not true
  limit 1;
  if v_target is null then
    raise exception using errcode='22023',message='CUENTA_CONFIRMADA_NO_ENCONTRADA';
  end if;
  -- Evitar que una ficha vinculada a un inmueble de otro condominio habilite acceso.
  if not exists (select 1 from public.inmuebles i
    where i.id=v_prop.inmueble_id and i.condominio_id=v_prop.condominio_id) then
    raise exception using errcode='22023',message='INMUEBLE_NO_CORRESPONDE';
  end if;
  insert into public.propietario_portal_accesos(propietario_id,user_id,activo,creado_por)
  values(v_prop.id,v_target,true,auth.uid())
  on conflict(propietario_id,user_id) do update set activo=true,creado_por=excluded.creado_por;
  -- Una ficha de propietario sólo puede tener la identidad verificada actual.
  update public.propietario_portal_accesos set activo=false
  where propietario_id=v_prop.id and user_id<>v_target and activo;
  return 'ACCESO_PROPIETARIO_VINCULADO';
end
$function$;


revoke all on function public.portal_vincular_propietario(uuid) from public,anon,authenticated;
grant execute on function public.portal_vincular_propietario(uuid) to authenticated;
revoke all on function public.portal_propietario_resumen() from public,anon,authenticated;
grant execute on function public.portal_propietario_resumen() to authenticated;
