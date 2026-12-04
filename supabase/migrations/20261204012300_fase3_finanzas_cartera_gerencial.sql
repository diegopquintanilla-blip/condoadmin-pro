CREATE OR REPLACE FUNCTION public.finanzas_cartera_gerencial(p_condominio uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_hoy date := (now() at time zone 'America/Lima')::date;
  v_resultado jsonb;
begin
  if p_condominio is null or
     public.tiene_rol_condominio(p_condominio, array['super_admin','admin','junta']::text[]) is not true then
    raise exception using errcode='42501', message='SIN_PERMISOS_CARTERA';
  end if;

  with base as (
    select r.id,r.inmueble_id,coalesce(r.unidad,'Sin unidad') as unidad,
           greatest(coalesce(r.saldo,0),0) as saldo,
           r.fecha_vencimiento,
           case when r.fecha_vencimiento < v_hoy
                then v_hoy-r.fecha_vencimiento else 0 end as dias_vencido
    from public.finanzas_saldos_recibos r
    where r.condominio_id=p_condominio
      and r.estado <> 'anulado'
      and coalesce(r.saldo,0)>0
  ), agregados as (
    select coalesce(sum(saldo),0) as total,
           coalesce(sum(saldo) filter(where dias_vencido>0),0) as vencido,
           coalesce(sum(saldo) filter(where dias_vencido=0 and fecha_vencimiento is not null),0) as por_vencer,
           coalesce(sum(saldo) filter(where fecha_vencimiento is null),0) as sin_vencimiento,
           count(*) as recibos_con_saldo,
           count(*) filter(where dias_vencido>0) as recibos_vencidos,
           coalesce(sum(saldo) filter(where dias_vencido between 1 and 30),0) as t_1_30,
           coalesce(sum(saldo) filter(where dias_vencido between 31 and 60),0) as t_31_60,
           coalesce(sum(saldo) filter(where dias_vencido between 61 and 90),0) as t_61_90,
           coalesce(sum(saldo) filter(where dias_vencido>90),0) as t_90
    from base
  ), unidades as (
    select inmueble_id,unidad,
           sum(saldo) as pendiente,
           sum(saldo) filter(where dias_vencido>0) as vencido,
           max(dias_vencido) as dias_maximos,
           count(*) filter(where dias_vencido>0) as recibos_vencidos
    from base
    where inmueble_id is not null
    group by inmueble_id,unidad
    having count(*) filter(where dias_vencido>0)>0
  )
  select jsonb_build_object(
    'fecha_corte', v_hoy,
    'saldo_total',a.total,
    'saldo_vencido',a.vencido,
    'saldo_por_vencer',a.por_vencer,
    'saldo_sin_vencimiento',a.sin_vencimiento,
    'recibos_con_saldo',a.recibos_con_saldo,
    'recibos_vencidos',a.recibos_vencidos,
    'proporcion_vencida',case when a.total>0
        then round(a.vencido*100/a.total,2) else 0 end,
    'tramos',jsonb_build_array(a.t_1_30,a.t_31_60,a.t_61_90,a.t_90),
    'unidades_criticas',coalesce((
      select jsonb_agg(to_jsonb(t) order by t.vencido desc,t.dias_maximos desc,t.unidad)
      from (
        select unidad,pendiente,coalesce(vencido,0) as vencido,
               dias_maximos,recibos_vencidos
        from unidades order by coalesce(vencido,0) desc,dias_maximos desc,unidad
        limit 15
      ) t
    ),'[]'::jsonb)
  ) into v_resultado from agregados a;

  return v_resultado;
end $function$


revoke all on function public.finanzas_cartera_gerencial(uuid) from public,anon,authenticated;
grant execute on function public.finanzas_cartera_gerencial(uuid) to authenticated;
