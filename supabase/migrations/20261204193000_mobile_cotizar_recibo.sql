-- CondominPro Móvil: cotización de recibo, solo lectura. NO inicia ni registra pagos.
-- El saldo se calcula del lado de PostgreSQL; nunca se acepta un importe desde la app.
create or replace function public.portal_cotizar_recibo(p_recibo uuid)
returns jsonb
language plpgsql stable security definer set search_path=''
as $$
declare v_usuario uuid:=(select auth.uid());
declare v_resultado jsonb;
begin
 if v_usuario is null then
   raise exception using errcode='42501',message='SIN_SESION';
 end if;
 if p_recibo is null then
   raise exception using errcode='22023',message='RECIBO_REQUERIDO';
 end if;
 select pg_catalog.jsonb_build_object(
  'recibo_id',r.id,
  'condominio_id',r.condominio_id,
  'codigo',r.codigo,
  'saldo',greatest(r.saldo,0),
  'moneda','PEN',
  'fecha_vencimiento',r.fecha_vencimiento,
  'pago_habilitado',false,
  'motivo','PASARELA_PENDIENTE'
 ) into v_resultado
 from public.finanzas_saldos_recibos r
 join public.inmuebles i on i.id=r.inmueble_id and i.condominio_id=r.condominio_id
 join public.propietarios p on p.inmueble_id=i.id and p.condominio_id=i.condominio_id
 join public.propietario_portal_accesos a on a.propietario_id=p.id
 join auth.users u on u.id=a.user_id
 where r.id=p_recibo
   and r.estado::text<>'anulado'
   and i.estado::text='activo'
   and p.estado::text='activo'
   and a.activo
   and a.user_id=v_usuario
   and u.email_confirmed_at is not null
   and u.is_anonymous is not true
   and nullif(btrim(p.email),'') is not null
   and lower(btrim(p.email))=lower(btrim(u.email))
 limit 1;
 if v_resultado is null then
   raise exception using errcode='42501',message='RECIBO_NO_AUTORIZADO';
 end if;
 return v_resultado;
end $$;

revoke all on function public.portal_cotizar_recibo(uuid) from public,anon,authenticated;
grant execute on function public.portal_cotizar_recibo(uuid) to authenticated;
