# CondominPro · Fase 5 — Mantenimiento y operaciones

## Objetivo y alcance implementado
- Mejorar sobre las tablas existentes `incidencias` y `tareas`; no duplicarlas.
- Alta de registro con prioridad y descripción; responsables y fechas para administradores/juntas.
- Seguimiento por fecha, prioridad, estado, responsable, filtros de título/estado y paginación de 25 registros.
- Alertas de vencimiento según fecha local `America/Lima`; contadores acotados a la página visible (no reportar como total global).
- Historial de cambios de estado, responsable, prioridad y fecha programada, generado por triggers en Supabase.
- El historial se consulta por condominio, módulo y hasta 250 movimientos recientes; no se ofrecen registros parciales como completos.
- Respetar los permisos existentes de operaciones por rol. Ningún cambio en finanzas.

## Validaciones realizadas
- Migración `fase5_operaciones_historial_estados` aplicada a Supabase.
- RLS de `public.operaciones_historial` activado.
- Triggers `incidencias_historial_cambios` y `tareas_historial_cambios` instalados.
- `authenticated` sin INSERT directo y `anon` sin SELECT.
- Una consulta autenticada sin identidad devuelve cero registros visibles.
- Estado inicial de historial: cero filas. Las modificaciones anteriores al cambio no pueden reconstruirse retroactivamente.
- Se conserva la base de operaciones existente y no se modificaron registros reales durante pruebas.

## Validación pendiente para cierre de fase
- GitHub Actions y Vercel del PR #70.
- Prueba de alta, cambio de responsable, prioridad, estado y fecha con cuenta administrativa de prueba.
- Confirmar que el trigger deja trazabilidad al cambiar registros y que no se puede falsificar el historial por REST.
- Probar operadores, conserjes y administradores en dos condominios distintos.
- Revisar accesibilidad móvil y calendario en el navegador autenticado.
- Definir SLA, evidencias documentales y mantenimiento periódico preventivo avanzado como siguiente iteración de esta fase si lo requieren los flujos reales.

## Dependencia anterior
La Fase 4 (PR #69) pasó los checks automáticos pero requiere probar acceso real de dos propietarios y sigue aislada de `main`. No bloquear el trabajo de mantenimiento; no afirmar completado su control funcional.
