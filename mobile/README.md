# CondominPro Móvil — MVP privado (Android / iOS)

Aplicación de consulta para propietarios, separada del dashboard administrativo. Usa la misma instancia de Supabase y la RPC `portal_propietario_resumen()`. No crea usuarios o vínculos automáticamente.

## Requisitos
- Node.js 22 LTS (22.13 o superior) y npm.
- Expo SDK 58, React Native 0.88.1, React 19.3.
- Cuenta administradora en CondominPro para registrar **propietario activo, inmueble y correo confirmado**, y vincular el acceso.
- Variables `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` configuradas en `mobile/.env` (solo clave pública).
- Android físico o emulador; para distribución iOS y Android, Expo EAS y cuentas respectivas de desarrollador.

## Arranque
```bash
cd mobile
npm ci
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


## Demo Android sin backend

La variante interna tiene un identificador de aplicación independiente. Con
`EXPO_PUBLIC_CONDOMINPRO_PREVIEW=demo` no inicializa Supabase: inicia con dos
propietarios ficticios y no permite registrar pagos. Sin esa variable, el cliente
conserva el flujo de Supabase y requiere sus variables públicas.

Desde `mobile/`, en macOS o Linux:

```bash
npm ci
npm run typecheck
npm test
EXPO_PUBLIC_CONDOMINPRO_PREVIEW=demo npx expo prebuild --platform android --no-install
(cd android && EXPO_PUBLIC_CONDOMINPRO_PREVIEW=demo ./gradlew assembleRelease)
```

Con JDK 21 y Android SDK configurados para la versión de React Native, el APK de
prueba se genera en `android/app/build/outputs/apk/release/app-release.apk`.
La firma del template es de desarrollo: no es un instalador para la tienda.
En GitHub Actions, el workflow móvil adjunta el APK como artefacto de 7 días
en pull requests que cambian el proyecto móvil.
En un proyecto de Expo/EAS previamente vinculado, el perfil equivalente es
`android-demo` (distribución interna). No utilices las credenciales de producción
ni registres el APK en tiendas.

Comprueba que Alameda solo muestre A-101 y DEMO-A-001 (S/ 145.50); cierra sesión
y entra a Parque, que solo debe mostrar B-204 y DEMO-B-001 (S/ 278.25). Revisa
también sus comunicados, pagos históricos simulados y la cotización sin cobro.
Esta demo valida el recorrido de la app, no los permisos del servicio real:
pruébalos en un proyecto Supabase de staging antes de distribuir a clientes.
