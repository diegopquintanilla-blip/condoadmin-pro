# Arquitectura de pagos para CondominPro Móvil — diseño, NO IMPLEMENTADO

## Decisión de producto
CondominPro presta software a administradoras, pero **los pagos de mantenimiento pertenecen al condominio**. Cada condominio debe autorizar su propia pasarela y cuenta de liquidación. No centralizar dinero de distintas comunidades en cuentas de CondominPro.

## Proveedores a homologar en sandbox
1. Mercado Pago Checkout Pro: checkout alojado y redirección compatible con móvil; tarjetas y Yape en Perú. Revisar habilitación para cada comercio y esquema de recepción por condominio. Fuente: https://www.mercadopago.com.pe/developers/es/docs/checkout-pro-orders/overview
2. Culqi Checkout / API: tarjetas, Yape, Plin y órdenes de pago según modalidad; webhooks. Verificar comisiones, topes, transferencias y merchant por condominio. Fuente: https://docs.culqi.com/es/documentacion/pagos-online/ordenes-de-pago/billetera-moviles/

No escoger proveedor definitivo ni tasas sin contrato del comercio y ambiente de pruebas.

## Requisitos del backend (Next.js / Vercel, no en la app)
- Endpoints autenticados:
  - POST /api/mobile/payments/create-session: recibe ID del recibo, nunca monto arbitrario; recupera titular autorizado desde identidad de Supabase; verifica pertenencia del recibo y saldo vigente con consulta de servidor; aplica bloqueo/concurrencia y crea intención idempotente.
  - POST /api/payments/provider-webhook: recibe notificación, valida firma/origen según proveedor, consulta la transacción mediante API del PSP, usa idempotencia; no depende de la URL de retorno.
  - GET /api/mobile/payments/:id: consulta estado de transacción aislado por propietario/condominio.
- Tabla `payment_intents`: id UUID, condominio_id, inmueble_id, recibo_id, user_id, provider, merchant_account_id, external_payment_id, amount_minor, currency='PEN', state, idempotency_key (unique por comercio), timestamps.
- Tabla `payment_events`: proveedor/event_id único, estado validación, cuerpo depurado o referencia externa (sin PAN/CVV), fecha de procesamiento y errores de reintento.
- Tabla `condominio_payment_accounts`: cada comercio con referencias y credenciales cifradas en almacenamiento secreto de servidor. RLS y configuración solo para admin autorizado; jamás exponer llaves secretas al móvil ni a variables EXPO_PUBLIC.
- Mapeo seguro con `pagos` y `recibos` existentes: solo al recibir verificación confirmada, evitar pago duplicado, comprobar monto/moneda y condominio. Actualizar saldo con mecanismo transaccional existente, no por una segunda lógica de cálculo.
- Gestión de reversos, reembolsos, pagos parciales, tasas y conciliación de la cuenta bancaria del condominio.
- Registrar audit log con actor/sistema, correlación, timestamps y sin datos de tarjeta.

## Amenazas que debe cubrir la homologación
1. Usuario A intenta pagar o consultar recibo de condominio B.
2. Se altera el monto en la petición del teléfono.
3. Webhook duplicado, reordenado, inválido o reenviado.
4. Cliente regresa del checkout sin pagar y muestra falsa confirmación.
5. Dos dispositivos intentan pagar el mismo recibo a la vez.
6. PSP liquida en una cuenta equivocada.
7. Fallo entre confirmación y actualización interna.
8. Pagos rechazados, pendientes, reversados y vencidos.

## Secuencia de entrega
P0: visualización y validación con dos titulares
P1: pasarela sandbox y orden de cobro por condominio
P2: webhooks + conciliación + idempotencia y pruebas de abuso
P3: piloto de un condominio en producción de pagos, con consentimiento
P4: habilitación gradual de comercios y notificaciones push.

## Regla de publicación
El checkout nunca se mostrará como operativo hasta contar con pruebas sandbox, validación de seguridad, cuenta autorizada, revisión legal/comercial de contrato, y aceptación de pruebas E2E. En iOS/Android revisar políticas aplicables a cobros por servicios físicos fuera de la app (cuotas de mantenimiento).
