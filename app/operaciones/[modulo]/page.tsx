import Link from 'next/link'
import {redirect,notFound} from 'next/navigation'
import {createSupabaseServerClient} from '@/lib/supabase/server'
import {OperacionesGestion} from '@/components/operaciones/OperacionesGestion'
import {OperacionesPanelV2,type Operacion,type Cambio} from '@/components/operaciones/OperacionesPanelV2'
const titles={incidencias:'Incidencias y mantenimiento',tareas:'Tareas operativas',comunicados:'Comunicados administrativos'} as const
type Module=keyof typeof titles
const validStates:Record<Module,string[]>={incidencias:['abierta','en_proceso','resuelta','cerrada'],tareas:['pendiente','en_proceso','terminada','cancelada'],comunicados:[]}

export default async function OperacionesPage({params,searchParams}:{params:Promise<{modulo:string}>;searchParams:Promise<{condominio?:string;estado?:string;pagina?:string;buscar?:string}>}){
 const {modulo}=await params
 if(!(modulo in titles))notFound()
 const key=modulo as Module
 const db=await createSupabaseServerClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)redirect('/login')
 const {data:members,error:accessError}=await db.from('condominio_usuarios').select('condominio_id,role').eq('user_id',user.id).eq('is_active',true)
 if(accessError)return <main role="alert" className="rounded-xl bg-red-50 p-5 text-red-800">No se pudieron validar los permisos.</main>
 const ids=(members??[]).map(m=>String(m.condominio_id))
 const query=await searchParams
 const requested=query.condominio
 const current=requested&&ids.includes(requested)?requested:ids[0]
 const estado=query.estado&&validStates[key].includes(query.estado)?query.estado:''
 const buscar=typeof query.buscar==='string'?query.buscar.trim().slice(0,70):''
 const pagina=Math.max(1,Math.min(10000,parseInt(query.pagina||'1',10)||1))
 const limite=25
 const {data:condos}=ids.length?await db.from('condominios').select('id,nombre').in('id',ids):{data:[]}
 const names=new Map((condos??[]).map(x=>[String(x.id),String(x.nombre)]))
 const role=String(members?.find(m=>String(m.condominio_id)===current)?.role||'')
 const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
 function href(id:string,page=1,e=estado,b=buscar){
  const p=new URLSearchParams({condominio:id})
  if(e)p.set('estado',e)
  if(b)p.set('buscar',b)
  if(page>1)p.set('pagina',String(page))
  return '/operaciones/'+key+'?'+p.toString()
 }
 if(key==='comunicados'){
  const result=current?await db.from('comunicados').select('id,titulo,descripcion,estado').eq('condominio_id',current).order('created_at',{ascending:false}).limit(100):{data:[],error:null}
  return <main className="mx-auto max-w-7xl space-y-6">
   <header className="rounded-[28px] bg-gradient-to-r from-[#0b2446] to-[#087c9e] p-8 text-white"><Link href="/dashboard" className="text-sky-100">← Dashboard</Link><h1 className="mt-4 text-3xl font-extrabold">{titles[key]}</h1></header>
   {result.error?<p role="alert" className="rounded-xl bg-red-50 p-5">No se pudieron cargar comunicados.</p>:current?<OperacionesGestion modulo="comunicados" condominio={current} role={role} items={(result.data??[]).map(x=>({id:String(x.id),titulo:String(x.titulo),descripcion:x.descripcion,estado:x.estado}))}/>:null}
  </main>
 }
 const base=current?db.from(key).select('id,titulo,descripcion,estado,prioridad,fecha_programada',{count:'exact'}).eq('condominio_id',current):null
 if(base&&estado)base.eq('estado',estado)
 if(base&&buscar)base.ilike('titulo','%'+buscar.replaceAll('%','\\%').replaceAll('_','\\_')+'%')
 const result=base?await base.order('created_at',{ascending:false}).order('id').range((pagina-1)*limite,pagina*limite-1):{data:[],error:null,count:0}
 // Consultar campos adicionales sólo de la página actual; no descargar el inventario completo.
 const values=current&&!result.error?await (key==='incidencias'
  ?db.from('incidencias').select('id,titulo,descripcion,estado,prioridad,fecha_programada,hora_programada,asignado_a')
   .eq('condominio_id',current).in('id',(result.data??[]).map(x=>x.id))
  :db.from('tareas').select('id,titulo,descripcion,estado,prioridad,fecha_programada,responsable')
   .eq('condominio_id',current).in('id',(result.data??[]).map(x=>x.id))):{data:[],error:null}
 const hist=current?await db.from('operaciones_historial')
  .select('id,registro_id,campo,valor_anterior,valor_nuevo,created_at')
  .eq('condominio_id',current).eq('modulo',key).order('created_at',{ascending:false}).limit(250):{data:[],error:null}
 const byId=new Map((values.data??[]).map(x=>[String(x.id),x]))
 const items:Operacion[]=(result.data??[]).map(x=>{
  const y=byId.get(String(x.id))
  return {id:String(x.id),titulo:String(x.titulo),descripcion:x.descripcion,
   estado:String(x.estado),prioridad:String(x.prioridad),
   fecha_programada:x.fecha_programada?String(x.fecha_programada):null,
   hora_programada:y&&'hora_programada'in y?String(y.hora_programada||'')||null:null,
   responsable:y&&'asignado_a'in y?String(y.asignado_a||'')||null:y&&'responsable'in y?String(y.responsable||'')||null:null}
 })
 const cambios:Cambio[]=(hist.data??[]).map(h=>({id:String(h.id),registro_id:String(h.registro_id),campo:String(h.campo),
  valor_anterior:h.valor_anterior,valor_nuevo:h.valor_nuevo,created_at:String(h.created_at)}))
 const error=Boolean(result.error||values.error||hist.error)
 return <main className="mx-auto max-w-7xl space-y-6">
  <header className="rounded-[28px] border border-white/10 bg-gradient-to-r from-[#0b2446] via-[#124c71] to-[#087c9e] p-8 text-white shadow-xl">
   <Link href="/dashboard" className="text-sm text-sky-100">← Volver al Dashboard</Link>
   <h1 className="mt-4 text-3xl font-extrabold">{titles[key]}</h1>
   <p className="mt-2 text-sm text-sky-100">Gestión por prioridades, programación, responsables y trazabilidad de cambios del condominio autorizado.</p>
  </header>
  {ids.length>1?<nav className="flex flex-wrap gap-2" aria-label="Seleccionar condominio">{ids.map(id=><Link href={href(id,1,'','')} key={id}
   className={'rounded-xl border px-4 py-2 text-sm '+(id===current?'border-sky-700 bg-sky-800 text-white':'border-slate-200 bg-white text-slate-700')}>{names.get(id)||id.slice(0,8)}</Link>)}</nav>:null}
  {!current?<p className="rounded-xl border bg-white p-6">No tienes condominios vinculados.</p>:null}
  {current?<form action={'/operaciones/'+key} method="get" className="grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-3">
   <input type="hidden" name="condominio" value={current}/>
   <label className="grid gap-1 text-sm font-semibold">Estado<select name="estado" defaultValue={estado} className="rounded-lg border p-3"><option value="">Todos</option>{validStates[key].map(s=><option value={s} key={s}>{s.replaceAll('_',' ')}</option>)}</select></label>
   <label className="grid gap-1 text-sm font-semibold">Buscar título<input name="buscar" maxLength={70} defaultValue={buscar} className="rounded-lg border p-3" placeholder="Buscar registro"/></label>
   <button type="submit" className="self-end rounded-xl bg-sky-800 px-5 py-3 font-bold text-white">Filtrar registros</button>
  </form>:null}
  {error?<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">No se pudieron cargar todos los datos. No se muestran registros parciales.</p>:null}
  {current&&!error?<OperacionesPanelV2 key={current+key} modulo={key} condominio={current} role={role} items={items} historial={cambios} today={hoy}/>:null}
  {current&&!result.error?<nav className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4 text-sm" aria-label="Paginación">
   <span>Página {pagina} · {result.count??0} registros encontrados</span>
   <div className="flex gap-2">{pagina>1?<Link className="rounded-lg border px-3 py-2 font-semibold" href={href(current,pagina-1)}>Anterior</Link>:null}
   {pagina*limite<(result.count??0)?<Link className="rounded-lg bg-sky-800 px-3 py-2 font-semibold text-white" href={href(current,pagina+1)}>Siguiente</Link>:null}</div>
  </nav>:null}
 </main>
}
