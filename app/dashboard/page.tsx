import {redirect} from 'next/navigation'
import Link from 'next/link'
import {ArrowRight,Building2,House,Receipt,Wallet} from 'lucide-react'
import {createSupabaseServerClient} from '@/lib/supabase/server'
import {loadCondoDashboard} from '@/lib/dashboard/dashboard-metrics'
import {ExecutiveDashboard} from '@/components/dashboard/ExecutiveDashboard'
import {DashboardPriorities,type PriorityMetrics} from '@/components/dashboard/DashboardPriorities'
import {AvisoCupo} from '@/components/planes/AvisoCupo'
export default async function DashboardPage({searchParams}:{searchParams:Promise<{condominio?:string}>}){
 const client=await createSupabaseServerClient()
 const {data:{user}}=await client.auth.getUser()
 if(!user)redirect('/login')
 const consultarMembresias=()=>client.from('condominio_usuarios').select('condominio_id,role').eq('user_id',user.id).eq('is_active',true)
 let {data:memberships,error}=await consultarMembresias()
 const {data:trial,error:trialError}=await client.from('demo_trials').select('condominio_id,expires_at').eq('user_id',user.id).maybeSingle()
 let activationError=false
 const demoExpirada=trial&&Date.parse(trial.expires_at)<=Date.now()
 if(!error&&!memberships?.length&&trial&&!demoExpirada){
  const {data:demoId,error:provisionError}=await client.rpc('preparar_condominio_demo')
  activationError=Boolean(provisionError)||!demoId
  if(!activationError)({data:memberships,error}=await consultarMembresias())
 }
 if(!memberships?.length&&(trialError||activationError||demoExpirada)){
  return <main className="mx-auto max-w-2xl rounded-2xl border bg-white p-8">
   <h1 className="text-2xl font-extrabold">{demoExpirada?'Tu evaluación de CondominPro ha finalizado':'No pudimos preparar tu condominio de prueba'}</h1>
   <Link href={demoExpirada?'/#contacto':'/dashboard'} className="mt-4 inline-block font-bold text-sky-800 underline">{demoExpirada?'Contactar al equipo':'Volver a intentar'}</Link>
  </main>
 }
 const ids=(memberships??[]).map(x=>String(x.condominio_id))
 const {data:commercialAdmin}=await client.from('prospectos_admins').select('user_id').eq('user_id',user.id).maybeSingle()
 const {data:condos}=ids.length?await client.from('condominios').select('id,nombre').in('id',ids):{data:[] as {id:string;nombre:string}[]}
 const names=new Map((condos??[]).map(x=>[String(x.id),String(x.nombre)]))
 const requested=(await searchParams).condominio
 const id=requested&&ids.includes(requested)?requested:ids[0]
 const {data:cupo}=id&&!error?await client.from('cupos_acciones').select('usadas,limite').eq('condominio_id',id).maybeSingle():{data:null}
 let overview:Record<string,unknown>={}
 let history:Record<string,unknown>[]=[]
 let loadFailed=false
 const emptyPriorities:PriorityMetrics={pagosPorValidar:null,incidenciasAbiertas:null,tareasPendientes:null,tareasVencidas:null}
 let priorities:PriorityMetrics=emptyPriorities
 const selectedRole=memberships?.find(m=>String(m.condominio_id)===id)?.role
 const canValidatePayments=['admin','super_admin','junta'].includes(String(selectedRole??''))
 if(id&&!error){
  // Conteos con HEAD: no se descargan datos personales ni movimientos financieros.
  // null significa consulta fallida; nunca mostrar un fallo como cero pendientes.
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  const [incidents,tasks,due,payments]=await Promise.all([
   client.from('incidencias').select('id',{count:'exact',head:true}).eq('condominio_id',id).in('estado',['abierta','en_proceso']),
   client.from('tareas').select('id',{count:'exact',head:true}).eq('condominio_id',id).in('estado',['pendiente','en_proceso']),
   client.from('tareas').select('id',{count:'exact',head:true}).eq('condominio_id',id).in('estado',['pendiente','en_proceso']).lt('fecha_programada',today),
   canValidatePayments?client.from('pagos').select('id',{count:'exact',head:true}).eq('condominio_id',id).eq('estado','pendiente_validar'):Promise.resolve({count:null,error:null}),
  ])
  priorities={
   incidenciasAbiertas:incidents.error?null:incidents.count,
   tareasPendientes:tasks.error?null:tasks.count,
   tareasVencidas:due.error?null:due.count,
   pagosPorValidar:canValidatePayments&&!payments.error?payments.count:null,
  }
 }
 if(id&&!error){
  const now=new Date()
  const from=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-11,1)).toISOString().slice(0,10)
  const to=now.toISOString().slice(0,10)
  try{const data=await loadCondoDashboard(client,id,from,to);overview=(data.overview??{}) as Record<string,unknown>;history=data.history as Record<string,unknown>[]}
  catch{loadFailed=true}
 }
 return <main className="mx-auto max-w-7xl space-y-6">
 <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0b2446] via-[#123d70] to-[#087c9e] px-7 py-9 text-white shadow-xl md:px-10"><div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border-[45px] border-white/10"/><div className="relative flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[.23em] text-cyan-200">Condomin-Pro / Centro de control</p><h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Dashboard ejecutivo</h1><p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">Visibilidad de tu operación, finanzas y comunidad desde un solo lugar.</p></div><div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 backdrop-blur"><p className="text-xs font-semibold uppercase tracking-widest text-blue-200">Estado de gestión</p><p className="mt-1 text-lg font-bold">{id?'Condominio activo':'Configuración pendiente'}</p></div></div></section>
 {error?<section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">No se pudieron verificar los permisos de tus condominios. Vuelve a iniciar sesión o contacta al administrador.</section>:null}
 {!error&&!id?<section className="rounded-[26px] border border-sky-200 bg-white p-7 shadow-sm md:p-9"><div className="flex items-start gap-4"><div className="rounded-2xl bg-sky-100 p-3 text-sky-800"><Building2 size={26}/></div><div><p className="text-xs font-bold uppercase tracking-widest text-sky-700">Activación inicial</p><h2 className="mt-2 text-2xl font-extrabold text-slate-900">Tu condominio está a un paso</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Registra el nombre oficial de tu primer condominio para activar la gestión de inmuebles, residentes y finanzas. No se crearán datos de prueba.</p><Link className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-800 px-6 py-3 text-sm font-bold text-white hover:bg-sky-900" href="/configuracion-inicial">Configurar mi condominio <ArrowRight size={17}/></Link></div></div></section>:null}
 {id&&!error?<section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold text-slate-900">Empieza a operar tu condominio</h2><p className="mt-1 text-sm text-slate-500">Ruta recomendada para tus primeros registros reales.</p><div className="mt-5 grid gap-3 md:grid-cols-3">{[{label:'1. Registrar inmuebles',href:'/bloques-inmobiliarios?condominio='+encodeURIComponent(id),Icon:House},{label:'2. Emitir recibos',href:'/finanzas?condominio='+encodeURIComponent(id),Icon:Receipt},{label:'3. Registrar pagos',href:'/finanzas?condominio='+encodeURIComponent(id),Icon:Wallet}].map(({label,href,Icon})=><Link key={label} href={href} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-bold text-slate-800 hover:border-sky-300 hover:bg-sky-50"><Icon size={20} className="text-sky-700"/>{label}<ArrowRight size={16} className="ml-auto text-slate-400"/></Link>)}</div></section>:null}
 {id?<div className="flex flex-wrap gap-2">{ids.map(x=><Link key={x} href={'/dashboard?condominio='+encodeURIComponent(x)} className={`rounded-lg border px-3 py-2 text-sm ${id===x?'border-sky-700 bg-sky-700 text-white':'bg-white text-slate-700'}`}>{names.get(x)??'Condominio '+x.slice(0,8)}</Link>)}</div>:null}
 {id&&demoExpirada&&trial?.condominio_id===id&&memberships?.some(m=>m.condominio_id===id&&m.role==='operador')&&<p role="status" className="rounded-xl bg-amber-50 p-4 text-amber-950">Tu evaluación finalizó. Puedes consultar los datos y <Link href="/#contacto" className="underline">contactar al equipo</Link> para activar tu plan.</p>}
 {id&&<p className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm font-semibold text-sky-900">Cupo del plan · {cupo?.usadas??0} de {cupo?.limite??10} acciones usadas</p>}
 {cupo&&cupo.usadas>=cupo.limite?<AvisoCupo limite={cupo.limite}/>:null}
 {loadFailed?<section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">No se pudieron cargar las métricas. Comprueba los permisos de Supabase.</section>:null}
 {commercialAdmin?<Link href="/administracion/prospectos" className="inline-flex rounded-xl bg-[#1f4b7a] px-5 py-3 font-bold text-white">Ver prospectos comerciales</Link>:null}
 {id&&!error?<DashboardPriorities condominio={id} metrics={priorities} canValidatePayments={canValidatePayments}/>:null}
 <ExecutiveDashboard condominio={id} overview={overview} history={history} configured={Boolean(id&&!error&&!loadFailed)}/>
 </main>
}
