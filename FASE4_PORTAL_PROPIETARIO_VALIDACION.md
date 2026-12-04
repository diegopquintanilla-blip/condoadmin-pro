# CondominPro — Fase 4: Portal del propietario

## Objetivo
Permitir a un titular consultar sólo sus unidades y los recibos, pagos y comunicados autorizados, sin darle rol administrativo ni exponer datos de otros condominios.

## Implementación
- `/mi-propiedad`: consulta privada de unidades vinculadas, saldos, hasta 50 recibos, hasta 50 pagos y 20 comunicados enviados.
- `/modulos/control-acceso/propietarios`: administradores y superadministradores pueden habilitar acceso por ficha activa y correo confirmado.
- `/login?destino=propietario`: registro/login diferenciado, sin provisión de condominio demo.
- `propietario_portal_accesos`: enlaces explícitos usuario-ficha, con RLS y SELECT sólo del propio usuario. Ningún usuario autenticado tiene INSERT/UPDATE/DELETE directos.
- RPC `portal_propietario_resumen()` y `portal_vincular_propietario(p_condominio,p_propietario)`: guardas de identidad, correo confirmado, estado activo, inmueble del mismo condominio y autorización de administrador antes de consultar fichas.
- Las RPC proyectan sólo columnas seleccionadas y no cambian las políticas globales de `pagos`, `recibos` ni `propietarios`.
- Acceso del propietario sólo lectura, sin acciones de pago/reserva en esta fase.

## Validaciones ejecutadas sobre Supabase
- Tabla de enlaces con RLS activo: verificado.
- Funciones EXECUTE no accesibles por `anon`: verificado.
- RPC de resumen sin sesión: error `42501 SIN_SESION`.
- Cuenta confirmada sin vínculo: devuelve 0 unidades, 0 recibos y 0 pagos.
- Intento de vincular bajo condominio no autorizado: error `42501 SIN_PERMISOS_VINCULACION`.
- No existen actualmente fichas de propietario activas con correo registrado: no se crean enlaces de ejemplo ni se afirma haber probado un caso positivo de vinculación.

## Antes de dar por cerrada la fase
1. CI/compilación Vercel aprobada para el último commit.
2. Validación manual de `/mi-propiedad` en móvil y escritorio.
3. Alta real de una ficha de propietario con inmueble y correo confirmado; vincular desde administración y verificar sus recibos.
4. Dos propietarios de unidades distintas y de condominios diferentes: confirmar que no existe lectura cruzada.
5. Comprobar cambios de estado/correo y revocación automática del acceso.
6. Continuar auditoría de funciones SECURITY DEFINER y protección Auth de la Fase 1.

**Límite funcional:** no se han habilitado pagos en línea, reservas, autogestión de incidencias ni descarga de documentos. Requieren módulos y pruebas posteriores.
