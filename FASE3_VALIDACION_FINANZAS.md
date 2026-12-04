# CondominPro — Fase 3: validación de cartera gerencial

**Fecha de implementación:** 2026-12-04 UTC

## Alcance
- Informe de lectura de cartera, accesible por `admin`, `super_admin` y `junta`, con membresía activa.
- Valores actuales de recibos menos pagos validados, excluyendo recibos anulados.
- Saldos pendientes, vencidos, por vencer y sin vencimiento; tramos de 1-30, 31-60, 61-90 y +90 días.
- Hasta 15 unidades priorizadas; incluye categoría **Sin unidad** para detectar recibos sin inmueble relacionado.
- Presupuestos anuales registrados (ingresos y egresos **planeados**, no ejecución).
- Acceso desde `/finanzas` a `/finanzas/cartera`.
- Sin migración de tablas ni escritura de pagos, recibos, presupuestos o cuentas bancarias.

## Verificaciones ejecutadas en Supabase
1. RPC presente, `SECURITY INVOKER`, `STABLE`.
2. `EXECUTE` revocado a `anon`, permitido a `authenticated`.
3. Usuario sin autorización: la llamada devuelve **42501 SIN_PERMISOS_CARTERA** (validado).
4. Prueba controlada en transacción `READ ONLY` con contexto de miembro administrativo: la RPC respondió correctamente.
5. En el condominio utilizado para prueba, saldo por cobrar: **S/ 350,00**, saldo vencido **S/ 350,00**, suma de tramos **S/ 350,00**; después del ajuste aparece una fila de seguimiento (recibo sin unidad asociada).
6. No se realizaron escrituras de datos financieros durante las pruebas.

## Pendiente antes de cierre
- Confirmar compilación de Vercel, estado de PR #68.
- Comprobar desde un navegador con sesión de administrador y junta la visualización, filtros de año y navegación.
- Revisar en una cuenta operadora que no se muestre el módulo y que la RPC rechace peticiones sin rol.
- Validar escala con múltiples recibos y presupuestos; el presupuesto anual se muestra como total solo con hasta 500 registros para evitar informes parciales.
- El proyecto no dispone de libro mayor validado de egresos ni conciliación bancaria automática; **no afirmar** que el presupuesto equivale a ejecución.

## Criterio de aprobación
Compilación aprobada, permisos probados con sesiones reales y revisión visual de estados vacíos y errores.
