'use client'
import {useState,type FormEvent} from 'react'
import {useRouter} from 'next/navigation'
import {supabase} from '@/lib/supabase/client'
import {AlertTriangle,CalendarDays,ClipboardCheck,Clock3,History,Plus,UserRound} from 'lucide-react'

type Modulo='incidencias'|'tareas'
export type Operacion={
 id:string;titulo:string;descripcion:string|null;estado:string;prioridad:string
 fecha_programada:string|null;hora_programada:string|null;responsable:string|null
}
export type Cambio={id:string;registro_id:string;campo:string;valor_anterior:string|null;valor_nuevo:string|null;created_at:string}
type Props={modulo:Modulo;condominio:string;role:string;items:Operacion[];historial:Cambio[];today:string}
const estados:Record<Modulo,string[]>={
 incidencias:['abierta','en_proceso','resuelta','cerrada'],
 tareas:['pendiente','en_proceso','terminada','cancelada']
}
const prioridades=['baja','media','alta']
const terminal=(m:Modulo,e:string)=>m==='incidencias'?['resuelta','cerrada'].includes(e):['terminada','cancelada'].includes(e)
const validarEstado=(m:Modulo,actual:string,siguiente:string)=>{
 if(actual===siguiente)return true
 if(m==='incidencias')return ({abierta:['en_proceso','resuelta'],en_proceso:['resuelta'],resuelta:['en_proceso','cerrada'],cerrada:[]} as Record<string,string[]>)[actual]?.includes(siguiente)??false
 return ({pendiente:['en_proceso','terminada','cancelada'],en_proceso:['terminada','cancelada'],terminada:[],cancelada:[]} as Record<string,string[]>)[actual]?.includes(siguiente)??false
}
export function OperacionesPanelV2({modulo,condominio,role,items,historial,today}:Props){
 const router=useRouter()
 const [titulo,setTitulo]=useState('')
 const [descripcion,setDescripcion]=useState('')
 const [responsable,setResponsable]=useState('')
 const [prioridad,setPrioridad]=useState('media')
 const [fecha,setFecha]=useState('')
 const [hora,setHora]=useState('')
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 const [visible,setVisible]=useState<string|null>(null)
 const writable=modulo==='incidencias'?Boolean(role):['super_admin','admin','junta','conserje'].includes(role)
 const manager=['super_admin','admin','junta','conserje'].includes(role)
 const puedePlanificar=['super_admin','admin','junta'].includes(role)
 const label=modulo==='incidencias'?'incidencia':'tarea'
 const pendientes=items.filter(x=>!terminal(modulo,x.estado))
 const vencidos=pendientes.filter(x=>Boolean(x.fecha_programada&&x.fecha_programada<today))
 const altas=pendientes.filter(x=>x.prioridad==='alta')
 async function crear(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(!writable||busy||titulo.trim().length<3)return
  setBusy(true);setNotice('')
  try{
   const base={condominio_id:condominio,titulo:titulo.trim(),descripcion:descripcion.trim()||null,prioridad,
    ...(modulo==='incidencias'?{
      asignado_a:puedePlanificar?responsable.trim()||null:null,
      fecha_programada:puedePlanificar&&fecha?fecha:null,
      hora_programada:puedePlanificar&&fecha&&hora?hora:null
    }:{
      responsable:puedePlanificar?responsable.trim()||null:null,
      fecha_programada:puedePlanificar&&fecha?fecha:null,
      tipo:'general'
    })}
   const {error}=await supabase.from(modulo).insert(base)
   if(error){setNotice('No se pudo crear el registro. Verifica permisos y campos.');return}
   setTitulo('');setDescripcion('');setResponsable('');setFecha('');setHora('')
   setNotice('Registro creado correctamente.');router.refresh()
  }catch{setNotice('No se pudo conectar al servicio.')}finally{setBusy(false)}
 }
 async function modificar(item:Operacion,campo:'estado'|'prioridad'|'responsable'|'fecha_programada',valor:string){
  if(!manager||busy)return
  if(campo==='estado'&&!validarEstado(modulo,item.estado,valor))return
  if(campo==='prioridad'&&!prioridades.includes(valor))return
  if(campo!=='estado'&&!puedePlanificar)return
  if(campo==='responsable'&&valor.length>120)return
  if(campo==='fecha_programada'&&valor&& !/^\d{4}-\d{2}-\d{2}$/.test(valor))return
  setBusy(true);setNotice('')
  try{
   const column=campo==='responsable'?(modulo==='incidencias'?'asignado_a':'responsable'):campo
   const update:Record<string,string|null>={[column]:valor||null}
   if(campo==='fecha_programada'&&modulo==='incidencias'&&!valor)update.hora_programada=null
   const {data,error}=await supabase.from(modulo).update(update).eq('id',item.id)
     .eq('condominio_id',condominio).select('id').maybeSingle()
   if(error||!data){setNotice('No se pudo actualizar. Comprueba permisos y transición de estado.');return}
   setNotice('Cambio guardado en el historial.');router.refresh()
  }catch{setNotice('No se pudo conectar al servicio.')}finally{setBusy(false)}
 }
 return <div className="space-y-6">
  <section aria-label="Indicadores operativos" className="grid gap-3 sm:grid-cols-3">
   {[{title:'Abiertos / en curso',value:pendientes.length,Icon:ClipboardCheck},{title:'Vencidos en esta página',value:vencidos.length,Icon:Clock3},{title:'Prioridad alta en esta página',value:altas.length,Icon:AlertTriangle}].map(({title,value,Icon})=><div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Icon size={21} className="text-sky-700"/><p className="mt-3 text-sm text-slate-600">{title}</p><strong className="text-2xl font-extrabold">{value}</strong></div>)}
  </section>
  <p className="text-xs text-slate-500">Los tres indicadores describen los registros de esta página, no el total histórico del condominio.</p>
  {writable?<form onSubmit={crear} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
   <h2 className="flex items-center gap-2 text-xl font-bold"><Plus size={20} className="text-sky-700"/> Crear {label}</h2>
   <div className="mt-4 grid gap-4 sm:grid-cols-2">
    <label className="grid gap-1 text-sm font-semibold">Título<input required minLength={3} maxLength={150} value={titulo} onChange={e=>setTitulo(e.target.value)} className="rounded-xl border border-slate-300 p-3" placeholder="Ej. Revisar luces del pasillo"/></label>
    <label className="grid gap-1 text-sm font-semibold">Prioridad<select value={prioridad} onChange={e=>setPrioridad(e.target.value)} className="rounded-xl border border-slate-300 bg-white p-3">{prioridades.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
    <label className="grid gap-1 text-sm font-semibold sm:col-span-2">Descripción<textarea maxLength={2000} rows={3} value={descripcion} onChange={e=>setDescripcion(e.target.value)} className="rounded-xl border border-slate-300 p-3" placeholder="Detalle del trabajo o incidencia"/></label>
    {puedePlanificar?<><label className="grid gap-1 text-sm font-semibold">Responsable<input maxLength={120} value={responsable} onChange={e=>setResponsable(e.target.value)} className="rounded-xl border border-slate-300 p-3" placeholder="Nombre del responsable"/></label>
    <label className="grid gap-1 text-sm font-semibold">Fecha programada<input type="date" value={fecha} onChange={e=>{setFecha(e.target.value);if(!e.target.value)setHora('')}} className="rounded-xl border border-slate-300 p-3"/></label>
    {modulo==='incidencias'?<label className="grid gap-1 text-sm font-semibold">Hora programada<input type="time" disabled={!fecha} value={hora} onChange={e=>setHora(e.target.value)} className="rounded-xl border border-slate-300 p-3 disabled:opacity-50"/></label>:null}</>:null}
   </div>
   <button disabled={busy} className="mt-5 rounded-xl bg-sky-800 px-5 py-3 font-bold text-white disabled:opacity-50">{busy?'Guardando…':'Crear '+label}</button>
  </form>:null}
  {notice?<p role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">{notice}</p>:null}
  <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
   <h2 className="p-6 text-xl font-bold">Seguimiento de {modulo}</h2>
   {items.length?<div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
    <thead className="bg-slate-50"><tr>{['Registro','Prioridad','Responsable','Programación','Estado','Seguimiento'].map(x=><th key={x} scope="col" className="p-4">{x}</th>)}</tr></thead>
    <tbody>{items.map(item=>{const vencida=Boolean(item.fecha_programada&&item.fecha_programada<today&&!terminal(modulo,item.estado));const movimientos=historial.filter(h=>h.registro_id===item.id)
     return <tr key={item.id} className="border-t align-top">
      <td className="max-w-xs p-4"><strong className="block">{item.titulo}</strong><span className="mt-1 block whitespace-pre-wrap break-words text-xs text-slate-600">{item.descripcion||'Sin descripción'}</span></td>
      <td className="p-4">{manager&&puedePlanificar?<select aria-label={'Prioridad de '+item.titulo} value={item.prioridad} onChange={e=>void modificar(item,'prioridad',e.target.value)} disabled={busy} className="rounded-lg border p-2">{prioridades.map(p=><option key={p} value={p}>{p}</option>)}</select>:<span className="capitalize">{item.prioridad}</span>}</td>
      <td className="min-w-40 p-4">{puedePlanificar?<input aria-label={'Responsable de '+item.titulo} key={item.id+'-resp-'+item.responsable} defaultValue={item.responsable??''} maxLength={120} onBlur={e=>{const v=e.target.value.trim();if(v!==(item.responsable??''))void modificar(item,'responsable',v)}} className="w-36 rounded-lg border p-2" disabled={busy}/>:item.responsable||'Sin asignar'}</td>
      <td className="p-4"><div className="flex items-center gap-2"><CalendarDays size={15} className="text-sky-700"/>{puedePlanificar?<input type="date" aria-label={'Fecha de '+item.titulo} value={item.fecha_programada??''} onChange={e=>void modificar(item,'fecha_programada',e.target.value)} disabled={busy} className="rounded-lg border p-2"/>:<span>{item.fecha_programada??'Sin programar'}</span>}</div>{vencida?<span className="mt-2 block text-xs font-bold text-red-700">Vencido</span>:null}{item.hora_programada?<span className="block text-xs text-slate-500">{item.hora_programada.slice(0,5)}</span>:null}</td>
      <td className="p-4">{manager?<select aria-label={'Estado de '+item.titulo} value={item.estado} disabled={busy||item.estado==='cerrada'||item.estado==='terminada'||item.estado==='cancelada'} onChange={e=>void modificar(item,'estado',e.target.value)} className="rounded-lg border p-2">{estados[modulo].filter(s=>validarEstado(modulo,item.estado,s)).map(s=><option key={s} value={s}>{s.replaceAll('_',' ')}</option>)}</select>:item.estado.replaceAll('_',' ')}</td>
      <td className="p-4"><button type="button" onClick={()=>setVisible(visible===item.id?null:item.id)} className="inline-flex items-center gap-1 font-semibold text-sky-800 underline"><History size={15}/> Historial ({movimientos.length})</button>{visible===item.id?<div className="mt-3 w-56 space-y-2 rounded-xl bg-slate-50 p-3 text-xs">{movimientos.length?movimientos.map(h=><div key={h.id} className="border-b pb-2"><strong className="capitalize">{h.campo.replaceAll('_',' ')}</strong><p className="mt-1 break-words">{h.valor_anterior||'—'} → {h.valor_nuevo||'—'}</p><time className="text-slate-500">{new Date(h.created_at).toLocaleString('es-PE',{timeZone:'America/Lima'})}</time></div>):'Sin cambios recientes registrados'}</div>:null}</td>
     </tr>})}</tbody>
   </table></div>:<p className="px-6 pb-6 text-sm text-slate-600">No se encontraron registros para los filtros seleccionados.</p>}
   <p className="p-4 text-xs text-slate-500">El historial muestra hasta 250 cambios recientes del condominio y el módulo. Los cambios más antiguos pueden no aparecer en este listado.</p>
  </section>
 </div>
}
