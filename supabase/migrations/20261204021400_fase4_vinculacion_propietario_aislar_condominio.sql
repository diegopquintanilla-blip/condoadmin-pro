CREATE OR REPLACE FUNCTION public.portal_vincular_propietario(p_condominio uuid, p_propietario uuid)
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
  if not public.tiene_rol_condominio(p_condominio,array['super_admin','admin']::text[]) then
    raise exception using errcode='42501',message='SIN_PERMISOS_VINCULACION';
  end if;
  select * into v_prop from public.propietarios where id=p_propietario and condominio_id=p_condominio;
  if not found or v_prop.estado::text <> 'activo' or v_prop.inmueble_id is null then
    raise exception using errcode='22023',message='PROPIETARIO_NO_APTO';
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

drop function if exists public.portal_vincular_propietario(uuid);
revoke all on function public.portal_vincular_propietario(uuid,uuid) from public,anon,authenticated;
grant execute on function public.portal_vincular_propietario(uuid,uuid) to authenticated;
