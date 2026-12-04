-- Fase 6 · Reservas transaccionales y comunicados publicados dentro del panel.
-- No hay registros de reservas, áreas ni comunicados al aplicar esta migración.
-- Las reservas se crean/modifican únicamente mediante RPC autenticadas.
revoke insert,update,delete on public.reservas from authenticated,anon;
grant select on public.reservas to authenticated;

create or replace function public.solicitar_reserva_area(
 p_condominio uuid,p_area uuid,p_fecha date,p_inicio time,p_fin time,p_invitados integer default 0
) returns uuid
language plpgsql volatile security definer set search_path=''
as $$
declare v_area public.areas_comunes%rowtype; v_id uuid; v_estado public.reservation_status;
begin
 if (select auth.uid()) is null or
    public.es_miembro_condominio(p_condominio) is not true then
    raise exception using errcode='42501',message='SIN_PERMISO_RESERVA';
 end if;
 if p_fecha is null or p_fecha < (now() at time zone 'America/Lima')::date or
    p_fecha > (now() at time zone 'America/Lima')::date + 365 or
    p_inicio is null or p_fin is null or p_inicio>=p_fin or
    p_invitados is null or p_invitados<0 or p_invitados>1000 then
    raise exception using errcode='22023',message='HORARIO_RESERVA_INVALIDO';
 end if;
 select * into v_area from public.areas_comunes
 where id=p_area and condominio_id=p_condominio and estado='activo'
 for update;
 if not found then raise exception using errcode='22023',message='AREA_NO_DISPONIBLE'; end if;
 if (v_area.horario_inicio is not null and p_inicio<v_area.horario_inicio) or
    (v_area.horario_fin is not null and p_fin>v_area.horario_fin) or
    (v_area.capacidad is not null and p_invitados>v_area.capacidad) or
    (v_area.permite_invitados is false and p_invitados>0) then
   raise exception using errcode='22023',message='RESTRICCIONES_DEL_AREA';
 end if;
 v_estado:=case when v_area.requiere_aprobacion then 'solicitada'::public.reservation_status else 'confirmada'::public.reservation_status end;
 if v_estado='confirmada' and exists (
  select 1 from public.reservas r
  where r.area_comun_id=p_area and r.condominio_id=p_condominio
    and r.fecha=p_fecha and r.estado='confirmada'
    and r.hora_inicio<p_fin and r.hora_fin>p_inicio
 ) then raise exception using errcode='23P01',message='HORARIO_YA_RESERVADO'; end if;
 insert into public.reservas
  (condominio_id,area_comun_id,fecha,fecha_reserva,hora_inicio,hora_fin,invitados,estado,created_by)
 values (p_condominio,p_area,p_fecha,p_fecha,p_inicio,p_fin,p_invitados,v_estado,(select auth.uid()))
 returning id into v_id;
 return v_id;
end $$;

create or replace function public.resolver_reserva_area(p_condominio uuid,p_reserva uuid,p_decision text)
returns text language plpgsql volatile security definer set search_path=''
as $$
declare v_res public.reservas%rowtype; v_area public.areas_comunes%rowtype;
begin
 if (select auth.uid()) is null or
    public.tiene_rol_condominio(p_condominio,array['super_admin','admin','junta']::text[]) is not true
 then raise exception using errcode='42501',message='SIN_PERMISO_APROBACION'; end if;
 if p_decision not in ('confirmada','cancelada') then
   raise exception using errcode='22023',message='DECISION_INVALIDA'; end if;
 select * into v_res from public.reservas where id=p_reserva and condominio_id=p_condominio for update;
 if not found or v_res.estado<>'solicitada' then
   raise exception using errcode='22023',message='RESERVA_NO_PENDIENTE'; end if;
 select * into v_area from public.areas_comunes
 where id=v_res.area_comun_id and condominio_id=p_condominio and estado='activo'
 for update;
 if not found then raise exception using errcode='22023',message='AREA_NO_DISPONIBLE'; end if;
 if p_decision='confirmada' then
  if v_res.fecha < (now() at time zone 'America/Lima')::date or
   (v_area.horario_inicio is not null and v_res.hora_inicio<v_area.horario_inicio) or
   (v_area.horario_fin is not null and v_res.hora_fin>v_area.horario_fin) then
   raise exception using errcode='22023',message='RESERVA_FUERA_DE_HORARIO'; end if;
  if exists(select 1 from public.reservas r where r.condominio_id=p_condominio
    and r.area_comun_id=v_res.area_comun_id and r.fecha=v_res.fecha
    and r.estado='confirmada' and r.id<>v_res.id
    and r.hora_inicio<v_res.hora_fin and r.hora_fin>v_res.hora_inicio) then
    raise exception using errcode='23P01',message='HORARIO_YA_RESERVADO'; end if;
 end if;
 update public.reservas set estado=p_decision::public.reservation_status,updated_at=now()
 where id=v_res.id and condominio_id=p_condominio;
 return p_decision;
end $$;

revoke all on function public.solicitar_reserva_area(uuid,uuid,date,time,time,integer) from public,anon,authenticated;
grant execute on function public.solicitar_reserva_area(uuid,uuid,date,time,time,integer) to authenticated;
revoke all on function public.resolver_reserva_area(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.resolver_reserva_area(uuid,uuid,text) to authenticated;

-- Nunca mostrar borradores a miembros ordinarios.
drop policy if exists comunicados_select_member on public.comunicados;
create policy comunicados_select_member on public.comunicados for select to authenticated
using (public.es_miembro_condominio(condominio_id) and estado='publicado');
-- Publicar dentro de la aplicación NO implica correo enviado.
create or replace function public.publicar_comunicado_panel(p_condominio uuid,p_comunicado uuid)
returns text language plpgsql volatile security definer set search_path=''
as $$
begin
 if (select auth.uid()) is null or
   public.tiene_rol_condominio(p_condominio,array['super_admin','admin','junta']::text[]) is not true then
   raise exception using errcode='42501',message='SIN_PERMISO_PUBLICAR'; end if;
 update public.comunicados set estado='publicado',canal='panel',enviado=false,updated_at=now()
 where id=p_comunicado and condominio_id=p_condominio
   and coalesce(estado,'borrador')='borrador'
   and nullif(btrim(contenido),'') is not null;
 if not found then raise exception using errcode='22023',message='COMUNICADO_NO_PUBLICABLE'; end if;
 return 'PUBLICADO_EN_PANEL';
end $$;
revoke all on function public.publicar_comunicado_panel(uuid,uuid) from public,anon,authenticated;
grant execute on function public.publicar_comunicado_panel(uuid,uuid) to authenticated;
