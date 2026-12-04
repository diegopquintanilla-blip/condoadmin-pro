-- Fase 7: informe gerencial agregado, sin datos personales ni escrituras.
-- SECURITY INVOKER y rol administrativo confirmado antes de consultar datos.
create or replace function public.reporte_gerencial_condominio(
 p_condominio uuid,p_anio integer default null
) returns jsonb
language plpgsql stable security invoker set search_path=''
as $$
declare
 v_anio int:=coalesce(p_anio,extract(year from now() at time zone 'America/Lima')::integer);
 v_hoy date:=(now() at time zone 'America/Lima')::date;
 v_result jsonb;
begin
 if p_condominio is null or public.tiene_rol_condominio(
  p_condominio,array['super_admin','admin','junta']::text[]) is not true then
  raise exception using errcode='42501',message='SIN_PERMISO_REPORTE';
 end if;
 if v_anio not between 2020 and 2100 then
  raise exception using errcode='22023',message='ANIO_INVALIDO';
 end if;
 with recibos as (
  select r.* from public.finanzas_saldos_recibos r
  where r.condominio_id=p_condominio and r.estado<>'anulado'
 ),
 pagos_validados as (
  select p.fecha_pago,p.monto from public.pagos p
  where p.condominio_id=p_condominio and p.estado='validado'
 ),
 movimientos as (
  select extract(month from fecha_pago)::int mes,coalesce(sum(monto),0) monto
  from pagos_validados where fecha_pago>=make_date(v_anio,1,1)
  and fecha_pago<make_date(v_anio+1,1,1)
  group by 1
 ),
 emisiones as (
  select extract(month from created_at at time zone 'America/Lima')::int mes,
    count(*)::int cantidad,coalesce(sum(total),0) monto
  from recibos where created_at>=make_date(v_anio,1,1)::timestamp at time zone 'America/Lima'
    and created_at<make_date(v_anio+1,1,1)::timestamp at time zone 'America/Lima'
  group by 1
 ),
 serie as (
  select g.n as mes,coalesce(m.monto,0) as recaudacion_validada,
    coalesce(e.cantidad,0) as recibos_emitidos,
    coalesce(e.monto,0) as importe_emitido
  from generate_series(1,12) g(n)
  left join movimientos m on m.mes=g.n
  left join emisiones e on e.mes=g.n
 ),
 incidencias as (
  select estado,prioridad from public.incidencias where condominio_id=p_condominio
 ),
 tareas as (
  select estado,fecha_programada from public.tareas where condominio_id=p_condominio
 )
 select jsonb_build_object(
  'anio',v_anio,'fecha_corte',v_hoy,
  'saldo_total_pendiente',(select coalesce(sum(greatest(saldo,0)),0) from recibos),
  'saldo_vencido',(select coalesce(sum(greatest(saldo,0)),0) from recibos where fecha_vencimiento<v_hoy),
  'recibos_vencidos',(select count(*) from recibos where fecha_vencimiento<v_hoy and saldo>0),
  'recaudacion_anual',(select coalesce(sum(monto),0) from movimientos),
  'recibos_emitidos_anual',(select coalesce(sum(cantidad),0) from emisiones),
  'incidencias_abiertas',(select count(*) from incidencias where estado in ('abierta','en_proceso')),
  'incidencias_prioridad_alta',(select count(*) from incidencias where estado in ('abierta','en_proceso') and prioridad='alta'),
  'tareas_pendientes',(select count(*) from tareas where estado in ('pendiente','en_proceso')),
  'tareas_vencidas',(select count(*) from tareas where estado in ('pendiente','en_proceso') and fecha_programada<v_hoy),
  'serie_mensual',(select coalesce(jsonb_agg(to_jsonb(s) order by mes),'[]'::jsonb) from serie s)
 ) into v_result;
 return v_result;
end $$;

revoke all on function public.reporte_gerencial_condominio(uuid,integer) from public,anon,authenticated;
grant execute on function public.reporte_gerencial_condominio(uuid,integer) to authenticated;
