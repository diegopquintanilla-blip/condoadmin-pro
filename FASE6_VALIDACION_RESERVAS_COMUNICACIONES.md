# CondominPro — Fase 6: reservas y comunicaciones

Fecha: 2026-12-04

## Implementado
- Solicitud de reservas de áreas activas por miembros autenticados, con restricción de fecha (hoy a un año), horario, aforo, invitados y pertenencia al condominio.
- Confirmación automática cuando el área no requiere aprobación; caso contrario queda `solicitada`.
- Aprobación o cancelación por administración o junta; verificaciones de conflicto antes de confirmar.
- Bloqueo transaccional `FOR UPDATE` sobre el área al solicitar o resolver, para serializar confirmaciones concurrentes.
- Acceso a funciones por `authenticated` exclusivamente; escritura directa de `reservas` revocada.
- Publicación de boletines **dentro del panel**, con `estado='publicado'` y `enviado=false`; no se envían correos.
- RLS: borradores de comunicados no visibles a miembros ordinarios. Administradores mantienen permisos sobre sus condominios.
- Nueva ruta `/comunicados` y ajuste del resumen del portal de propietario (si existe un propietario vinculado).
- Se utilizan las tablas `areas_comunes`, `reservas` y `comunicados` existentes; al inicio tenían **cero filas** en el condominio de producción.

## Verificaciones ejecutadas sobre Supabase
- `authenticated` sin `INSERT` ni `UPDATE` directos a `reservas`.
- `anon` sin permisos `EXECUTE` en las tres RPC nuevas.
- Sin sesión: solicitud de reserva rechazada `42501 SIN_PERMISO_RESERVA`.
- Sin sesión: publicación de comunicado rechazada `42501 SIN_PERMISO_PUBLICAR`.
- Política de comunicados publicada y visible en `pg_policies`.
- Ninguna prueba alteró registros comerciales existentes.

## Pendientes de aceptación
- Revisar GitHub Actions y la compilación Vercel del PR #71.
- Registrar un área real y verificar creación/autoconfirmación, solicitud sujeta a aprobación, cancelación y conflicto horario.
- Comprobar con dos usuarios concurrentes que no se confirma un solapamiento.
- Revisar cuentas con roles admin, junta, operador y miembro de condominios diferentes.
- Probar publicación interna y consultar el comunicado desde otra sesión.
- Validar Portal del Propietario cuando se complete su PR #69.
- Configurar proveedor de email verificado, opt-in, límites, plantillas, entregas y reintentos antes de habilitar campañas masivas.

**Alcance importante:** no se ha habilitado el envío externo de email. No confundir `publicado` con `enviado`.
