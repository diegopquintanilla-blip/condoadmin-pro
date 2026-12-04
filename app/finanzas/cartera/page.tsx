import Link from 'next/link'
import {redirect} from 'next/navigation'
import {ArrowLeft,AlertTriangle,ArrowUpRight} from 'lucide-react'
import {createSupabaseServerClient} from '@/lib/supabase/server'

type Unidad={unidad:string;pendiente:number;vencido:number;dias_maximos:number;recibos_vencidos:number}
type Cartera={
 fecha_corte:string;saldo_total:number;saldo_vencido:number;saldo_por_vencer:number
 saldo_sin_vencimiento:number;recibos_con_saldo:number;recibos_vencidos:number
 proporcion_vencida:number;tramos:number[];unidades_criticas:Unidad[]
}
const soles=(n:number)=>new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(n)
const fmt=(v:unknown)=>soles(Number(v??0))
const labels=['1–30 días','31–60 días','61–90 días','Más de 90 días']

export default async function CarteraGerencialPage({searchParams}:{
 searchParams:Promise<{condominio?:string;anio?:string}>
}){
 const db=await createSupabaseServerClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)redirect('/login')
 const {data:members,error:accessError}=await db.from('condominio_usuarios').select('condominio_id,role')
  .eq('user_id',user.id).eq('is_active',true)
 if(accessError)return <main role="alert" className="rounded-xl bg-red-50 p-6 text-red-800">No se pudieron validar tus permisos.</main>
 const allowed=(members??[]).filter(m=>['super_admin','admin','junta'].includes(String(m.role)))
 const ids=allowed.map(m=>String(m.condominio_id))
 const params=await searchParams
 const id=params.condominio&&ids.includes(params.condominio)?params.condominio:ids[0]
 const actual=Number(new Intl.DateTimeFormat('en-US',{year:'numeric',timeZone:'America/Lima'}).format(new Date()))
 const anio=params.anio&&/^20\d{2}$/.test(params.anio)?Math.max(2000,Math.min(actual+1,Number(params.anio))):actual
 const [condos,cartera,presupuesto]=await Promise.all([
  ids.length?db.from('condominios').select('id,nombre').in('id',ids):Promise.resolve({data:[],error:null}),
  id?db.rpc('finanzas_cartera_gerencial',{p_condominio:id}):Promise.resolve({data:null,error:null}),
  id?db.from('presupuestos').select('tipo,monto',{count:'exact'}).eq('condominio_id',id).eq('anio',anio).limit(501):Promise.resolve({data:[],count:0,error:null}),
 ])
 const nombres=new Map((condos.data??[]).map(x=>[String(x.id),String(x.nombre)]))
 const ok=Boolean(id&&!cartera.error&&cartera.data)
 const resumen=ok?cartera.data as Cartera:null
 const presupuestoCompleto=!presupuesto.error&&(presupuesto.count??0)<=500
 const presupuestoIngreso=presupuestoCompleto?(presupuesto.data??[]).filter(p=>p.tipo==='ingreso').reduce((s,p)=>s+Number(p.monto||0),0):null
 const presupuestoEgreso=presupuestoCompleto?(presupuesto.data??[]).filter(p=>p.tipo==='egreso').reduce((s,p)=>s+Number(p.monto||0),0):null
 const scope=new URLSearchParams({condominio:id??''}).toString()
 return <main className="mx-auto max-w-7xl space-y-6">
  <header className="rounded-[28px] bg-gradient-to-r from-[#0b2446] to-[#087c9e] p-7 text-white shadow-lg md:p-9">
   <Link href={'/finanzas?'+scope} className="inline-flex items-center gap-2 text-sm font-semibold text-sky-100"><ArrowLeft size={17}/> Finanzas</Link>
   <h1 className="mt-4 text-3xl font-extrabold">Cartera de cobranza gerencial</h1>
   <p className="mt-2 text-sm text-blue-100">Saldos de recibos vigentes y vencidos, según pagos validados. Información actual; no es un cierre histórico ni una conciliación bancaria.</p>
  </header>
  {!ids.length?<section className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">Este informe está disponible para administración y junta de los condominios autorizados.</section>:null}
  {ids.length>1?<nav aria-label="Seleccionar condominio" className="flex flex-wrap gap-2">{ids.map(x=><Link key={x} href={'?'+new URLSearchParams({condominio:x,anio:String(anio)})} className={'rounded-xl border px-4 py-2 text-sm font-semibold '+(x===id?'bg-sky-800 text-white':'bg-white text-slate-700')}>{nombres.get(x)??x.slice(0,8)}</Link>)}</nav>:null}
  {id&&<p className="text-sm text-slate-600">Condominio: <strong>{nombres.get(id)??'Autorizado'}</strong>{resumen?' · Corte: '+resumen.fecha_corte+' (Lima)':''}</p>}
  {cartera.error?<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">No se pudieron calcular los saldos. Comprueba permisos o conexión. No se muestran datos estimados.</div>:null}
  {resumen&&<>
   <section aria-labelledby="cartera-resumen" className="space-y-4">
    <h2 id="cartera-resumen" className="text-xl font-bold">Estado actual de la cartera</h2>
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
     {[
      ['Saldo total por cobrar',resumen.saldo_total],
      ['Saldo vencido',resumen.saldo_vencido],
      ['Saldo aún no vencido',resumen.saldo_por_vencer],
      ['Sin fecha de vencimiento',resumen.saldo_sin_vencimiento],
     ].map(([name,value])=><div key={String(name)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><dt className="text-sm font-medium text-slate-600">{name}</dt><dd className="mt-3 text-2xl font-extrabold tabular-nums text-slate-950">{fmt(value)}</dd></div>)}
    </dl>
    <div className="flex flex-wrap gap-3 rounded-xl bg-sky-50 p-4 text-sm text-sky-950">
     <strong>{Number(resumen.recibos_con_saldo).toLocaleString('es-PE')} recibos con saldo</strong>
     <span>·</span><strong>{Number(resumen.recibos_vencidos).toLocaleString('es-PE')} vencidos</strong>
     <span>·</span><span>Proporción vencida de la cartera: <strong>{Number(resumen.proporcion_vencida).toLocaleString('es-PE')}%</strong></span>
    </div>
    <p className="text-xs text-slate-500">La proporción vencida se calcula como saldo vencido / saldo total pendiente; no equivale a tasa de morosidad por propietario o unidad.</p>
   </section>
   <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h2 className="text-xl font-bold">Antigüedad de los saldos vencidos</h2>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
     {labels.map((label,i)=><div key={label} className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-600">{label}</p><strong className="mt-2 block text-xl tabular-nums">{fmt(resumen.tramos[i])}</strong></div>)}
    </div>
   </section>
   <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-3 p-6">
     <div><h2 className="text-xl font-bold">Unidades que requieren seguimiento</h2><p className="mt-1 text-sm text-slate-600">Hasta 15 unidades, ordenadas por mayor saldo vencido.</p></div>
     <Link href={'/finanzas/conciliacion?'+scope+'&estado=vencido'} className="inline-flex items-center gap-2 text-sm font-bold text-sky-800">Ver todos los recibos vencidos <ArrowUpRight size={15}/></Link>
    </div>
    {resumen.unidades_criticas.length?<div className="overflow-x-auto"><table className="w-full text-left text-sm">
     <thead className="bg-slate-50 text-slate-700"><tr>{['Unidad','Saldo total','Saldo vencido','Máx. días vencidos','Recibos vencidos'].map(t=><th key={t} className="whitespace-nowrap p-4" scope="col">{t}</th>)}</tr></thead>
     <tbody>{resumen.unidades_criticas.map((u,i)=><tr key={u.unidad+'-'+i} className="border-t"><th scope="row" className="p-4 font-bold">{u.unidad}</th><td className="p-4">{fmt(u.pendiente)}</td><td className="p-4 font-bold">{fmt(u.vencido)}</td><td className="p-4">{u.dias_maximos}</td><td className="p-4">{u.recibos_vencidos}</td></tr>)}</tbody>
    </table></div>:<p className="px-6 pb-6 text-sm text-slate-600">No hay unidades con recibos vencidos en este momento.</p>}
   </section>
  </>}
  {id&&<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
   <div className="flex flex-wrap items-end justify-between gap-3">
    <div><h2 className="text-xl font-bold">Presupuesto registrado</h2><p className="text-sm text-slate-600">Montos anuales planificados. No representan ingresos ni gastos ejecutados.</p></div>
    <form className="flex items-end gap-2"><input type="hidden" name="condominio" value={id}/><label className="grid gap-1 text-sm font-bold">Año<input name="anio" type="number" min="2000" max={actual+1} defaultValue={anio} className="w-28 rounded-lg border border-slate-300 p-2"/></label><button className="rounded-lg bg-sky-800 px-4 py-2 font-bold text-white">Consultar</button></form>
   </div>
   {!presupuestoCompleto?<p role="alert" className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">No se puede mostrar un total íntegro del presupuesto. Revisa la consulta y sus permisos.</p>:<dl className="mt-4 grid gap-3 sm:grid-cols-2">{[['Ingresos presupuestados',presupuestoIngreso],['Egresos presupuestados',presupuestoEgreso]].map(([name,value])=><div key={String(name)} className="rounded-xl bg-slate-50 p-4"><dt className="text-sm text-slate-600">{name}</dt><dd className="mt-2 text-xl font-bold">{fmt(value)}</dd></div>)}</dl>}
   <p className="mt-4 flex items-start gap-2 text-xs text-slate-500"><AlertTriangle size={16} aria-hidden="true"/> El seguimiento de ejecución presupuestaria y fondos de reserva requiere registrar egresos e ingresos reales con su documentación y conciliación.</p>
  </section>}
 </main>
}
