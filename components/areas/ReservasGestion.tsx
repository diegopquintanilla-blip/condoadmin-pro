'use client'
import {useState,type FormEvent} from 'react'
import {useRouter} from 'next/navigation'
import {supabase} from '@/lib/supabase/client'

type Area={id:string;nombre:string;horario_inicio:string|null;horario_fin:string|null;capacidad:number|null;requiere_aprobacion:boolean}
type Reserva={id:string;area_comun_id:string|null;fecha:string;hora_inicio:string|null;hora_fin:string|null;estado:string;invitados:number}
export function ReservasGestion({condominio,areas,reservas,canManage}:{
 condominio:string;areas:Area[];reservas:Reserva[];canManage:boolean
}){
 const router=useRouter()
 const [area,setArea]=useState(areas[0]?.id??'')
 const [fecha,setFecha]=useState('')
 const [inicio,setInicio]=useState('')
 const [fin,setFin]=useState('')
 const [invitados,setInvitados]=useState(0)
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 const nombres=new Map(areas.map(a=>[a.id,a.nombre]))
 const elegida=areas.find(a=>a.id===area)
 async function solicitar(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy||!area||!fecha||!inicio||!fin||inicio>=fin)return
  setBusy(true);setNotice('')
  try{
   const {error}=await supabase.rpc('solicitar_reserva_area',{
    p_condominio:condominio,p_area:area,p_fecha:fecha,p_inicio:inicio,p_fin:fin,p_invitados:invitados
   })
   if(error){setNotice(error.message.includes('HORARIO_YA_RESERVADO')?'Ese horario ya está confirmado. Elige otro.':error.message.includes('RESTRICCIONES_DEL_AREA')?'La solicitud no cumple el horario o aforo del área.':'No fue posible solicitar la reserva. Comprueba fechas y permisos.');return}
   setNotice('Reserva registrada. Revisa su estado en el listado.')
   router.refresh()
  }catch{setNotice('No se pudo conectar con las reservas.')}finally{setBusy(false)}
 }
 async function resolver(id:string,decision:'confirmada'|'cancelada'){
  if(busy||!canManage)return
  setBusy(true);setNotice('')
  try{
   const {error}=await supabase.rpc('resolver_reserva_area',{
    p_condominio:condominio,p_reserva:id,p_decision:decision
   })
   if(error){setNotice(error.message.includes('HORARIO_YA_RESERVADO')?'No se puede aprobar: ya existe una reserva confirmada para ese horario.':'No fue posible resolver la solicitud. Comprueba los permisos.');return}
   setNotice(decision==='confirmada'?'Reserva aprobada.':'Reserva cancelada.')
   router.refresh()
  }catch{setNotice('No se pudo resolver la solicitud.')}finally{setBusy(false)}
 }
 return <section className="space-y-5">
  <form onSubmit={solicitar} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
   <h2 className="text-xl font-bold">Solicitar reserva de área común</h2>
   <p className="mt-1 text-sm text-slate-600">Las áreas sin aprobación se confirman si el horario está libre. Las demás quedan pendientes de autorización.</p>
   {!areas.length?<p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm">Primero registra un área común activa.</p>:<div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
    <label className="grid gap-1 text-sm font-semibold lg:col-span-2">Área<select required value={area} onChange={e=>setArea(e.target.value)} className="rounded-lg border p-3">{areas.map(a=><option value={a.id} key={a.id}>{a.nombre}</option>)}</select></label>
    <label className="grid gap-1 text-sm font-semibold">Fecha<input required type="date" value={fecha} onChange={e=>setFecha(e.target.value)} className="rounded-lg border p-3"/></label>
    <label className="grid gap-1 text-sm font-semibold">Desde<input required type="time" value={inicio} onChange={e=>setInicio(e.target.value)} className="rounded-lg border p-3"/></label>
    <label className="grid gap-1 text-sm font-semibold">Hasta<input required type="time" value={fin} onChange={e=>setFin(e.target.value)} className="rounded-lg border p-3"/></label>
    <label className="grid gap-1 text-sm font-semibold">Invitados<input type="number" min={0} max={1000} value={invitados} onChange={e=>setInvitados(Number(e.target.value))} className="rounded-lg border p-3"/></label>
    <div className="flex items-end lg:col-span-4"><button disabled={busy||!area} className="rounded-xl bg-sky-800 px-5 py-3 font-bold text-white disabled:opacity-50">{busy?'Procesando…':'Solicitar reserva'}</button></div>
   </div>}
   {elegida?<p className="mt-3 text-xs text-slate-500">Horario permitido: {elegida.horario_inicio?.slice(0,5)||'No definido'} – {elegida.horario_fin?.slice(0,5)||'No definido'} · Aforo: {elegida.capacidad??'No definido'} · {elegida.requiere_aprobacion?'Requiere aprobación':'Confirmación automática'}</p>:null}
   {notice?<p role="status" className="mt-3 rounded-lg bg-sky-50 p-3 text-sm text-sky-900">{notice}</p>:null}
  </form>
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
   <h2 className="p-6 text-xl font-bold">Reservas del condominio</h2>
   <p className="px-6 pb-3 text-xs text-slate-500">Últimas 50 reservas; los datos de usuarios no se exponen en este listado.</p>
   {reservas.length?<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr>{['Área','Fecha','Horario','Invitados','Estado','Acción'].map(t=><th key={t} className="whitespace-nowrap p-3">{t}</th>)}</tr></thead><tbody>{reservas.map(r=><tr key={r.id} className="border-t"><td className="p-3 font-semibold">{nombres.get(r.area_comun_id??'')||'Área no disponible'}</td><td className="p-3">{r.fecha}</td><td className="p-3">{r.hora_inicio?.slice(0,5)||'—'} – {r.hora_fin?.slice(0,5)||'—'}</td><td className="p-3">{r.invitados}</td><td className="p-3 capitalize">{r.estado}</td><td className="p-3">{canManage&&r.estado==='solicitada'?<div className="flex gap-2"><button type="button" disabled={busy} onClick={()=>void resolver(r.id,'confirmada')} className="rounded-lg bg-emerald-700 px-3 py-2 font-semibold text-white disabled:opacity-50">Aprobar</button><button type="button" disabled={busy} onClick={()=>void resolver(r.id,'cancelada')} className="rounded-lg border px-3 py-2 font-semibold disabled:opacity-50">Rechazar</button></div>:'—'}</td></tr>)}</tbody></table></div>:<p className="px-6 pb-6 text-sm text-slate-600">No hay reservas registradas.</p>}
  </section>
 </section>
}
