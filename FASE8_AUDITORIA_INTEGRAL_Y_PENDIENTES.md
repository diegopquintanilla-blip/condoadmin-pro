# CondominPro — Auditoría Fase 8 y validación de Fase 7

Fecha: 2026-12-04

## Entregables implementados
- Nuevo informe gerencial filtrado por año y condominio, con **recaudación validada histórica**, importes emitidos por mes, **saldo actual** pendiente y vencido, y operaciones abiertas/vencidas.
- Exportación **CSV compatible con Excel** y vista de impresión para guardar **PDF desde el navegador**; no se afirma producir un archivo XLSX nativo ni PDF generado en el servidor.
- Funcion SQL `reporte_gerencial_condominio(uuid,integer)` `SECURITY INVOKER` con autorización administrativa por condominio y sin datos personales.
- CI corregida: el workflow de validación de recuperación ahora compila **el commit real** del PR en lugar de la rama fija `recovery/condoadmin-v2`; además se ejecuta en pushes a `main`.

## Pruebas realmente ejecutadas contra Supabase
- Función instalada, `SECURITY DEFINER=false`, ejecución anónima denegada, acceso autenticado condicionado al rol.
- Cuenta sin permisos: `42501 SIN_PERMISO_REPORTE`.
- `anon`: `42501 permission denied for function`.
- Prueba transaccional controlada con contexto administrativo: retorna **12 meses**; la suma de recaudación mensual y el total de recaudación anual coinciden, en el ejemplo ambos cero.
- La misma prueba retorna saldo actual por cobrar S/350, sin modificar registros.
- Cero tablas públicas sin RLS y cero vistas públicas sin `security_invoker=true`.

## Hallazgos abiertos del analizador de Supabase (no resueltos)
- 12 funciones `SECURITY DEFINER` invocables por roles `authenticated`: varias son necesarias para autorización, portal y reservas; requieren pruebas de abuso individual y controles de `search_path` y privilegios antes de modificar sus permisos.
- Protección contra contraseñas filtradas desactivada en Supabase Auth; requiere habilitarse y verificar configuración.
- No se han realizado pruebas E2E con propietarios reales, reservas simultáneas reales ni pruebas de carga representativas.
- No hay libro mayor validado de gastos ejecutados ni saldos bancarios conciliados. **No debe mostrarse** ejecución presupuestaria contable como si existiera.

## Antes de certificar el producto
- Validar compilación y despliegue de este PR y de `main`.
- Probar en navegador con sesión admin/junta y propietario, permisos cruzados de condominios y exportación CSV/PDF.
- Reconciliar recibos vs pagos, medir latencia bajo carga y validar vistas móviles.
- Habilitar protección contra contraseñas filtradas y revisar las 12 funciones privilegiadas.

## Política de entrega
El cierre técnico de esta fase se limita a los componentes entregados y verificaciones disponibles. El informe no representa certificación integral de seguridad ni auditoría contable.
