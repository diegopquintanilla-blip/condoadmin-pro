-- Fase 4: evitar vincular a un propietario con una unidad de otro condominio.
-- Inspección previa: 0 propietarios existentes y 0 vínculos cruzados.
alter table public.propietarios
add constraint propietarios_same_condominio_inmueble_fk
foreign key (condominio_id,inmueble_id)
references public.inmuebles(condominio_id,id);
