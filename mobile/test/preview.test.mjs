import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPreviewClient, previewAccounts, previewPassword } from '../lib/preview.ts'

test('la demo no entrega datos sin sesión ni acepta credenciales reales', async () => {
  const client = createPreviewClient()
  assert.equal((await client.auth.getSession()).data.session, null)
  assert.ok((await client.auth.signInWithPassword({ email: 'real@example.com', password: previewPassword })).error)
  assert.equal((await client.rpc('portal_propietario_resumen')).error.code, '42501')
})

test('dos sesiones sucesivas tienen datos separados; solo se cotiza un recibo propio y no se cobra', async () => {
  const client = createPreviewClient()
  const [a, b] = previewAccounts
  const events = []
  const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => events.push([event, session?.user.email]))
  const cases = [
    [a, 'A-101', 'DEMO-A-001', 'DEMO-B-001', 145.50],
    [b, 'B-204', 'DEMO-B-001', 'DEMO-A-001', 278.25],
  ]
  for (const [owner, unit, ownReceipt, foreignReceipt, balance] of cases) {
    assert.equal((await client.auth.signInWithPassword({ email: owner.email, password: previewPassword })).error, null)
    const { data, error } = await client.rpc('portal_propietario_resumen')
    assert.equal(error, null)
    assert.deepEqual(data.unidades.map(x => x.unidad), [unit])
    assert.equal(data.unidades[0].condominio, owner.edificio)
    assert.deepEqual(data.recibos.map(x => x.id), [ownReceipt])
    assert.deepEqual(data.pagos.map(x => x.recibo_codigo), [ownReceipt])
    assert.match(data.comunicados[0].titulo, new RegExp(owner.edificio))
    assert.equal(data.saldo_pendiente, balance)
    assert.deepEqual((await client.rpc('portal_cotizar_recibo', { p_recibo: ownReceipt })).data,
      { recibo_id: ownReceipt, saldo: balance, moneda: 'PEN', pago_habilitado: false })
    assert.equal((await client.rpc('portal_cotizar_recibo', { p_recibo: foreignReceipt })).error.code, '42501')
    assert.equal((await client.rpc('iniciar_pago')).error.code, '42501')
    await client.auth.signOut()
    assert.equal((await client.rpc('portal_propietario_resumen')).error.code, '42501')
  }
  subscription.unsubscribe()
  assert.deepEqual(events, [['SIGNED_IN', a.email], ['SIGNED_OUT', undefined], ['SIGNED_IN', b.email], ['SIGNED_OUT', undefined]])
})
