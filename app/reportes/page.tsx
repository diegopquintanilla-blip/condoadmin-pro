import Link from 'next/link'
import {redirect} from 'next/navigation'
import {FileBarChart,ShieldCheck,TrendingUp,AlertTriangle} from 'lucide-react'
import {createSupabaseServerClient} from '@/lib/supabase/server'
import {ExportarReporte,type Reporte} from '@/components/reportes/ExportarReporte'

export const metadata={title:'Reportes gerenciales | CondominPro',robots:{index:false,follow:false}}
const soles=(n:number)=>new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(n)
const meses=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']

export default async function ReportesPage({searchParams}:{searchParams:Promise<{condominio?:string;anio?:string}>}){
 const db=await createSupabaseServerClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)redirect('/login')
 const {data:members,error:accessError}=await db.from('condominio_usuarios')
  .select('condominio_id,role').eq('user_id',user.id).eq('is_active',true)
 if(accessError)return <main role="alert" className="rounded-xl bg-red-50 p-5 text-red-800">No se pudo verificar tu autorización.</main>
 const allowed=(members??[]).filter(m=>['admin','super_admin','junta'].includes(String(m.role)))
 const ids=allowed.map(m=>String(m.condominio_id))
 const params=await searchParams
 const id=params.condominio&&ids.includes(params.condominio)?params.condominio:ids[0]
 const todayYear=Number(new Intl.DateTimeFormat('en-US',{year:'numeric',timeZone:'America/Lima'}).format(new Date()))
 const anio=params.anio&&/^20\d{2}$/.test(params.anio)?Math.max(2020,Math.min(todayYear+1,Number(params.anio))):todayYear
 const [condos,report]=await Promise.all([
  ids.length?db.from('condominios').select('id,nombre').in('id',ids):Promise.resolve({data:[],error:null}),
  id?db.rpc('reporte_gerencial_condominio',{p_condominio:id,p_anio:anio}):Promise.resolve({data:null,error:null})
 ])
 const names=new Map((condos.data??[]).map(c=>[String(c.id),String(c.nombre)]))
 const data=id&&!report.error&&report.data?report.data as Reporte:null
 const series=Array.isArray(data?.serie_mensual)?data.serie_mensual:[]
 const max=Math.max(1,...series.map(s=>Number(s.recaudacion_validada)||0))
 function route(x:string,y:number){return '/reportes?'+new URLSearchParams({condominio:x,anio:String(y)})}
 return <main className="mx-auto max-w-7xl space-y-6 print:mx-0 print:max-w-none print:space-y-4">
  <header className="rounded-[28px] bg-gradient-to-r from-[#0b2446] to-[#087c9e] p-8 text-white shadow-lg print:bg-white print:p-2 print:text-black print:shadow-none">
   <Link href="/dashboard" className="text-sm text-sky-100 print:hidden">← Dashboard</Link>
   <h1 className="mt-4 flex items-center gap-3 text-3xl font-extrabold print:mt-0"><FileBarChart/> Reporte gerencial</h1>
   <p className="mt-2 text-sm text-blue-100 print:text-slate-700">Resultados financieros y operativos por condominio, con fecha de corte y valores validados.</p>
  </header>
  {!ids.length?<p className="rounded-xl border bg-white p-6">Los informes gerenciales están disponibles para administración y junta autorizadas.</p>:null}
  {ids.length>1?<nav aria-label="Condominio" className="flex flex-wrap gap-2 print:hidden">{ids.map(x=><Link key={x} href={route(x,anio)} className={'rounded-xl border px-4 py-2 text-sm font-semibold '+(x===id?'bg-sky-800 text-white':'bg-white')}>{names.get(x)||x.slice(0,8)}</Link>)}</nav>:null}
  {id?<div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border bg-white p-5 print:border-none print:p-0">
   <div><p className="text-xs uppercase tracking-wider text-slate-500">Condominio autorizado</p><strong className="text-lg">{names.get(id)||'Condominio'}</strong>{data?<p className="text-sm text-slate-600">Corte: {data.fecha_corte} · Año de movimientos: {data.anio}</p>:null}</div>
   <form className="flex items-end gap-2 print:hidden"><input type="hidden" name="condominio" value={id}/><label className="grid gap-1 text-sm font-bold">Año<input type="number" name="anio" min="2020" max={todayYear+1} defaultValue={anio} className="w-28 rounded-lg border p-2"/></label><button className="rounded-lg bg-sky-800 px-4 py-2 font-bold text-white">Consultar</button></form>
  </div>:null}
  {report.error?<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">No fue posible generar el informe. No se muestran cifras estimadas. Verifica permisos y conexión.</p>:null}
  {data?<>
   <div className="flex flex-wrap justify-between gap-3"><div className="flex items-center gap-2 text-sm text-sky-900"><ShieldCheck size={18}/><span>Datos del condominio autorizado</span></div><ExportarReporte data={data} condominio={names.get(id??'')||'Condominio'}/></div>
   <section aria-labelledby="finanzas" className="space-y-3">
    <h2 id="finanzas" className="flex items-center gap-2 text-xl font-bold"><TrendingUp size={21}/> Finanzas</h2>
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
     {[
      ['Recaudación validada del año',soles(Number(data.recaudacion_anual))],
      ['Saldo por cobrar actual',soles(Number(data.saldo_total_pendiente))],
      ['Saldo vencido actual',soles(Number(data.saldo_vencido))],
      ['Recibos vencidos',Number(data.recibos_vencidos).toLocaleString('es-PE')]
     ].map(([label,value])=><div key={label} className="rounded-2xl border bg-white p-5 shadow-sm"><dt className="text-xs font-semibold text-slate-500">{label}</dt><dd className="mt-3 break-words text-2xl font-extrabold tabular-nums text-slate-950">{value}</dd></div>)}
    </dl>
    <p className="text-xs text-slate-500">Los saldos corresponden al corte actual, mientras que la recaudación corresponde al año seleccionado. No son indicadores de ejecución presupuestal ni saldos conciliados de banco.</p>
   </section>
   <section className="rounded-2xl border bg-white p-6 shadow-sm">
    <h2 className="text-xl font-bold">Recaudación mensual validada · {anio}</h2>
    <div className="mt-5 space-y-3">{series.map(s=><div key={s.mes} className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 text-sm"><span>{meses[s.mes-1]}</span><div className="h-4 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sky-700" style={{width:Math.max(0,Number(s.recaudacion_validada))/max*100+'%'}}/></div><strong className="tabular-nums">{soles(Number(s.recaudacion_validada))}</strong></div>)}</div>
    <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-2">Mes</th><th className="p-2">Recibos emitidos</th><th className="p-2">Importe emitido</th><th className="p-2">Pagos validados</th></tr></thead><tbody>{series.map(s=><tr key={s.mes} className="border-t"><td className="p-2">{meses[s.mes-1]}</td><td className="p-2">{s.recibos_emitidos}</td><td className="p-2">{soles(Number(s.importe_emitido))}</td><td className="p-2">{soles(Number(s.recaudacion_validada))}</td></tr>)}</tbody></table></div>
   </section>
   <section className="space-y-3" aria-labelledby="operacion">
    <h2 id="operacion" className="flex items-center gap-2 text-xl font-bold"><AlertTriangle size={21}/> Gestión operativa actual</h2>
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
     ['Incidencias abiertas',data.incidencias_abiertas],
     ['Incidencias abiertas de alta prioridad',data.incidencias_prioridad_alta],
     ['Tareas pendientes',data.tareas_pendientes],
     ['Tareas vencidas',data.tareas_vencidas]
    ].map(([name,num])=><div className="rounded-2xl border bg-white p-5 shadow-sm" key={String(name)}><dt className="text-sm text-slate-600">{name}</dt><dd className="mt-3 text-3xl font-extrabold tabular-nums">{Number(num).toLocaleString('es-PE')}</dd></div>)}</dl>
    <p className="text-xs text-slate-500">Incidencias y tareas son valores actuales del condominio y no un histórico por año. La fecha de corte se indica arriba.</p>
   </section>
   <footer className="rounded-xl border bg-slate-50 p-4 text-xs text-slate-600">CondominPro · Informe de consulta, sin datos personales. El archivo CSV es compatible con Excel; para PDF utiliza «Imprimir / guardar PDF» del navegador. No certifica auditoría contable.</footer>
  </>:null}
 </main>
}
