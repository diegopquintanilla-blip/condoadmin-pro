# CondominPro — Upgrade de rendimiento RLS y validación de producción

Fecha de aplicación: 2026-12-04.

## Cambios reales
- 13 políticas RLS optimizadas mediante sustitución exclusivamente de `auth.uid()` por `(select auth.uid())` conservando la estructura `USING` / `WITH CHECK`, roles y condiciones de autorización anteriores.
- Migración versionada `20261204090000_optimizacion_rls_initplan.sql`.
- No se alteraron datos de usuarios, condominios, pagos o cobranzas.

## Validaciones en Supabase de producción
- Migración aplicada correctamente.
- 13/13 políticas muestran el formato optimizado de `auth.uid()`.
- Analizador de rendimiento ya no informa la advertencia `auth_rls_initplan` (antes: 13 ocurrencias).
- Tablas en `public` sin RLS: 0.
- Vistas en `public` sin `security_invoker`: 0.
- Simulación en transacción read-only del rol authenticated sin identidad: 0 registros visibles en condominios, condominio_usuarios, pagos e incidencias.

## Advertencias abiertas (sin modificación en este cambio)
- Supabase indica 6 parejas de índices duplicados y 11 casos de políticas RLS permisivas superpuestas; requieren análisis de planes/semántica antes de consolidar.
- El analizador de seguridad advirtió 12 funciones de tipo SECURITY DEFINER ejecutables por usuarios autenticados y que el control de contraseñas filtradas está deshabilitado.
- Las pruebas funcionales E2E de propietarios, permisos entre distintos condominios y reservas concurrentes permanecen pendientes. No afirmar que son aprobadas solo por CI.

## Validación de despliegue
Verificar que el commit de este cambio compile por GitHub Actions y Vercel antes de fusionarlo. Después verificar por separado el commit de main y el estado de su despliegue de producción.
