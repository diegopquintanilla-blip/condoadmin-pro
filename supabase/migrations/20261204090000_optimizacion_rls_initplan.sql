-- Performance: optimizar 13 políticas RLS sin cambiar condiciones de acceso.
-- Se preservan las expresiones actuales; se envuelve solo auth.uid() en subconsulta
-- para que PostgreSQL pueda evaluar la identidad una vez por consulta.
-- Referencia: Supabase RLS Performance / auth_rls_initplan.
do $$
declare p record;
declare stmt text;
declare touched integer := 0;
begin
 for p in
  select x.tablename,x.policyname,x.qual,x.with_check,x.cmd
  from pg_policies x
  join (values
   ('cobranza_contactos','cobranza_contactos_registrar'),
   ('condominio_usuarios','condominio_usuarios_select'),
   ('condominios','condominios_insert_auth'),
   ('condominios','condominios_select_member'),
   ('incidencias','incidencias_insert_member'),
   ('pagos','pagos_insert_member'),
   ('perfiles','perfiles_insert_own'),
   ('perfiles','perfiles_select_own'),
   ('perfiles','perfiles_update_own'),
   ('servicios','servicios_insert'),
   ('vehiculos','vehiculos_insert'),
   ('votaciones','votaciones_insert'),
   ('votos','votos_select_own')
  ) as expected(tablename,policyname)
    on x.tablename=expected.tablename and x.policyname=expected.policyname
  where x.schemaname='public'
 loop
  if (coalesce(p.qual,'') || coalesce(p.with_check,'')) not like '%auth.uid()%' then
   raise exception 'La política % en % no coincide con la versión auditada',p.policyname,p.tablename;
  end if;
  stmt := format('alter policy %I on public.%I',p.policyname,p.tablename);
  if p.qual is not null then
   stmt:=stmt||' using ('||replace(p.qual,'auth.uid()','(select auth.uid())')||')';
  end if;
  if p.with_check is not null then
   stmt:=stmt||' with check ('||replace(p.with_check,'auth.uid()','(select auth.uid())')||')';
  end if;
  execute stmt;
  touched:=touched+1;
 end loop;
 if touched<>13 then
  raise exception 'Se esperaban 13 políticas; encontradas %',touched;
 end if;
end $$;
