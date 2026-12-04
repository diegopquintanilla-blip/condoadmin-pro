# CondominPro Móvil — MVP privado (Android / iOS)

Aplicación de consulta para propietarios, separada del dashboard administrativo. Usa la misma instancia de Supabase y la RPC `portal_propietario_resumen()`. No crea usuarios o vínculos automáticamente.

## Requisitos
- Node.js 22 LTS y npm.
- Expo SDK 58, React Native 0.88, React 19.3.
- Cuenta administradora en CondominPro para registrar **propietario activo, inmueble y correo confirmado**, y vincular el acceso.
- Variables `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` configuradas en `mobile/.env` (solo clave pública).
- Android físico o emulador; para distribución iOS y Android, Expo EAS y cuentas respectivas de desarrollador.

## Arranque
```bash
cd mobile
npm install
npx expo install expo-secure-store react-native-url-polyfill
cp .env.example .env
# Completar URL y clave pública. Nunca la service_role.
npx expo start
```
En Windows PowerShell: `Copy-Item .env.example .env`.

## Primera versión implementada
- Inicio y cierre de sesión con Supabase Auth.
- Recuperación de sesión.
- Vista de saldo, unidades, últimos recibos, pagos registrados y comunicados mediante una única RPC por identidad.
- Recarga manual y estados de cuenta sin acceso o error.
- Sin credenciales de servicio, sin consulta de tablas financieras globales y sin cobros falsos.
- Botón de pago deliberadamente no habilitado mientras no exista pasarela confiable por condominio.

## Bloqueadores antes de usar con clientes
1. Realizar E2E con al menos dos propietarios de diferentes unidades y condominios; comprobar RLS y revocación.
2. Confirmar política de almacenamiento de sesión en dispositivo; el adaptador SecureStore simple puede requerir almacenamiento cifrado para tokens grandes. Reemplazarlo por el patrón de cifrado AES + AsyncStorage documentado por Supabase si se detectan sesiones mayores al límite de SecureStore.
3. Backend de pagos: cada condominio vinculado a su propia cuenta de proveedor, configuración cifrada, identificación de recibo y monto **calculado por servidor**, idempotencia, webhook firmado y confirmación del proveedor antes de registrar `pagos.validado`.
4. Probar sandbox, pagos duplicados, cancelaciones, reversos, comprobantes y conciliación; ninguna clave privada en cliente.
5. Probar build iOS/Android, enlaces profundos, accesibilidad, política de privacidad y publicación en stores.

## Arquitectura de pagos objetivo
```
App (recibo) → Backend CondominPro (autorización del recibo)
 → Pasarela del CONDOMINIO (checkout alojado)
 → Notificación webhook verificada → Backend
 → actualización transaccional e idempotente de pago
 → nueva consulta del saldo / recibo
```

El retorno del checkout al teléfono **nunca** confirma pago. No habilitar el botón hasta que este flujo esté probado.

## Desarrollo posterior
- Notificaciones push con consentimiento (Expo Notifications + FCM/APNs).
- Reservas y solicitudes de incidencias mediante RPC dedicadas al propietario.
- Recuperación de contraseña y acceso biométrico (sin saltarse la sesión de Supabase).
- Offline solo para datos no sensibles, con invalidación y sin cachear información de otras unidades.

**Estado:** prototipo fuente agregado a GitHub. No se ejecutaron builds nativos ni pagos reales desde este entorno.
