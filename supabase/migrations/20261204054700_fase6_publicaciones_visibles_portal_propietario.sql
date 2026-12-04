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
    select p.condominio_id,p.inmueble_id,i.codigo as unidad,
      c.nombre as condominio,min(p.full_name) as propietario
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
    group by p.condominio_id,p.inmueble_id,i.codigo,c.nombre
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
        where co.estado='publicado' and co.destinatario_tipo in ('todos','propietarios')
        order by co.created_at desc,co.id desc limit 20
      ) q),'[]'::jsonb)
  ) into v_result;
  return v_result;
end
$function$;
revoke all on function public.portal_propietario_resumen() from public,anon,authenticated;
grant execute on function public.portal_propietario_resumen() to authenticated;
