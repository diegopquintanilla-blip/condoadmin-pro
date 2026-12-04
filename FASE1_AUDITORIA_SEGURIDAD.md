# CondominPro — Fase 1: auditoría de seguridad y acceso por condominio

Fecha: 2026-12-04 UTC. Fuente: catálogo de PostgreSQL y políticas RLS del proyecto Supabase `condoadmin-pro`; código de la rama `main`.

## Comprobaciones realizadas (base de producción, consultas de solo lectura)
- Tablas `public` sin RLS: **0**.
- Vistas `public` sin `security_invoker=true`: **0**.
- Relaciones cruzadas existentes en las comprobaciones de `votos/votaciones`, `pagos/recibos` y `residentes/inmuebles`: **0**.
- Registros en `auditoria` con `condominio_id IS NULL`: **0** al momento de evaluar.
- Políticas de inserción de votos y acceso a auditoría: expresiones corregidas y comprobadas en `pg_policies`.
- Clave foránea compuesta `votos(condominio_id,votacion_id)` -> `votaciones(condominio_id,id)`: **presente**.
- Claves foráneas compuestas de recibos/pagos y residentes/inmuebles: **presentes**.

## Correcciones desplegadas en Supabase
Migración remota `fase1_reforzar_rls_votos_auditoria` (versión `20261204010918`).
1. La política `votos_insert` exige pertenencia a condominio y coincidencia explícita entre el voto y la votación. La FK ya impedía el cruce: es defensa en profundidad.
2. `auditoria_select_admin` exige condominio definido y rol autorizado.
3. `auditoria_insert_member` exige condominio definido, identidad del actor y rol administrativo; se impide el ingreso de eventos anónimos o arbitrarios por usuarios de comunidad.

## Advertencias del analizador de seguridad (pendientes)
- 7 RPC de tipo `SECURITY DEFINER` ejecutables por usuarios autenticados. Algunas son intencionales y tienen verificaciones de identidad y autorización; se requiere una prueba de abuso función por función antes de revocar permisos. Referencia: https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
- Protección de contraseñas filtradas desactivada: habilitarla en configuración Supabase Auth cuando esté disponible. https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- El futuro rol propietario requiere políticas por **unidad**, no solo por **condominio**. No habilitarle acceso general a tablas sensibles hasta construirlas y probarlas.

## Pruebas por rol necesarias antes de aprobar el portal propietario
- Sesión anónima: sin lectura de datos privados.
- Usuario de condominio A: sin acceso a registros de condominio B (SELECT, INSERT, UPDATE y DELETE).
- Operador: sin permisos de aprobar pagos ni administrar accesos.
- Administrador/junta: operaciones permitidas únicamente para su condominio y función.
- Propietario: exclusivamente sus unidades y recibos; datos comunes públicos del propio condominio.
- Intentos de voto duplicado, de voto cruzado y de validación de pagos sin permiso: rechazados.
- Auditar payloads y almacenamiento de documentos y comprobantes de pago, incluido acceso directo por URL.

**Criterio de cierre:** las comprobaciones estructurales ya pasan. Falta una batería de pruebas autenticadas con perfiles de prueba aislados y análisis de los RPC advertidos; hasta entonces la fase tiene validación técnica parcial, no certificación integral de seguridad.
