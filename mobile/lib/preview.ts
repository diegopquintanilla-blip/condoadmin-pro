import type { Session } from '@supabase/supabase-js'

export const previewEnabled = process.env.EXPO_PUBLIC_CONDOMINPRO_PREVIEW === 'demo'

const demoOwners = [
  { id: 'demo-a', email: 'propietario.a@example.test', edificio: 'Condominio Demo Alameda', unidad: 'A-101', recibo: 'DEMO-A-001', saldo: 145.50, pago: 20 },
  { id: 'demo-b', email: 'propietario.b@example.test', edificio: 'Condominio Demo Parque', unidad: 'B-204', recibo: 'DEMO-B-001', saldo: 278.25, pago: 35 },
] as const

export const previewAccounts = demoOwners.map(({ email, edificio }) => ({ email, edificio }))
export const previewPassword = 'demo-local'

type Listener = (event: 'SIGNED_IN' | 'SIGNED_OUT', session: Session | null) => void
function makeSession(owner: typeof demoOwners[number]): Session {
  return {
    access_token: 'offline-demo', refresh_token: 'offline-demo', expires_in: 3600, token_type: 'bearer',
    user: { id: owner.id, email: owner.email, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-12-01T00:00:00Z' },
  }
}

// Demo adapter: all data is synthetic. No storage, network call or real credentials.
export function createPreviewClient() {
  let session: Session | null = null
  const listeners = new Set<Listener>()
  const publish = (event: 'SIGNED_IN' | 'SIGNED_OUT', next: Session | null) => {
    session = next
    for (const listener of listeners) listener(event, next)
  }
  const forbidden = () => ({ data: null, error: { code: '42501' } })
  return {
    auth: {
      async getSession() { return { data: { session } } },
      onAuthStateChange(listener: Listener) {
        listeners.add(listener)
        return { data: { subscription: { unsubscribe: () => { listeners.delete(listener) } } } }
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const owner = demoOwners.find(candidate => candidate.email === email)
        if (!owner || password !== previewPassword) return { error: { code: 'invalid_credentials' } }
        publish('SIGNED_IN', makeSession(owner))
        return { error: null }
      },
      async signOut() { publish('SIGNED_OUT', null); return { error: null } },
    },
    async rpc(name: string, args?: { p_recibo?: string }) {
      const owner = demoOwners.find(candidate => candidate.id === session?.user.id)
      if (!owner) return forbidden()
      if (name === 'portal_cotizar_recibo') {
        if (args?.p_recibo !== owner.recibo) return forbidden()
        return { data: { recibo_id: owner.recibo, saldo: owner.saldo, moneda: 'PEN', pago_habilitado: false }, error: null }
      }
      if (name !== 'portal_propietario_resumen') return forbidden()
      return {
        data: {
          unidades: [{ condominio_id: owner.id, inmueble_id: owner.unidad, condominio: owner.edificio, unidad: owner.unidad }],
          saldo_pendiente: owner.saldo,
          recibos: [{ id: owner.recibo, codigo: owner.recibo, periodo: '2026-12', fecha_vencimiento: '2026-12-31', total: owner.saldo + owner.pago, saldo: owner.saldo, estado: 'pendiente' }],
          pagos: [{ id: 'pago-' + owner.id, fecha_pago: '2026-12-05', monto: owner.pago, estado: 'validado', recibo_codigo: owner.recibo }],
          comunicados: [{ id: 'aviso-' + owner.id, titulo: 'Comunicado de ' + owner.edificio, contenido: 'Datos ficticios. No se realizará ningún cobro.', created_at: '2026-12-01T00:00:00Z' }],
        },
        error: null,
      }
    },
  }
}
