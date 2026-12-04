'use client'
import {useState,type FormEvent} from 'react'
import {useRouter} from 'next/navigation'
import {UserRoundPlus} from 'lucide-react'
import {supabase} from '@/lib/supabase/client'

type Unidad={id:string;codigo:string}
export function RegistrarPropietario({condominioId,unidades}:{condominioId:string;unidades:Unidad[]}){
 const router=useRouter()
 const [nombre,setNombre]=useState('')
 const [email,setEmail]=useState('')
 const [inmueble,setInmueble]=useState(unidades[0]?.id??'')
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 const [ok,setOk]=useState(false)

 async function guardar(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy||!inmueble||nombre.trim().length<3||!email.includes('@'))return
  setBusy(true);setNotice('');setOk(false)
  try{
   const correo=email.trim().toLowerCase()
   const {data:{user}}=await supabase.auth.getUser()
   if(!user){setNotice('Sesión expirada. Vuelve a iniciar sesión.');return}
   // Verificación orientativa para evitar dos fichas idénticas desde el formulario.
   // La integridad de condominio e inmueble se comprueba en PostgreSQL.
   const existing=await supabase.from('propietarios').select('id').eq('condominio_id',condominioId)
    .eq('inmueble_id',inmueble).ilike('email',correo).limit(1)
   if(existing.error){setNotice('No se pudo verificar si el propietario ya existe.');return}
   if(existing.data?.length){setNotice('Ya existe una ficha con este correo para la unidad seleccionada.');return}
   const {error}=await supabase.from('propietarios').insert({
    condominio_id:condominioId,inmueble_id:inmueble,full_name:nombre.trim(),email:correo,
    created_by:user.id,estado:'activo'
   })
   if(error){setNotice(error.message==='LIMITE_ACCIONES_ALCANZADO'?'Alcanzaste el límite de acciones del plan.':'No se pudo registrar el propietario. Revisa permisos, unidad y datos.');return}
   setNombre('');setEmail('');setOk(true)
   setNotice('Propietario registrado. Ahora debe confirmar su cuenta y podrás habilitar el portal desde el listado.')
   router.refresh()
  }catch{setNotice('No se pudo confirmar el registro. Inténtalo nuevamente.')}finally{setBusy(false)}
 }
 return <section className="rounded-2xl border border-sky-200 bg-white p-5 shadow-sm sm:p-6">
  <div className="flex items-center gap-3"><UserRoundPlus className="text-sky-700"/><h2 className="text-xl font-bold">Registrar titular de inmueble</h2></div>
  <p className="mt-2 text-sm text-slate-600">El registro no crea automáticamente una cuenta. El titular se registrará con el correo indicado y deberá confirmarlo antes de recibir acceso.</p>
  {!unidades.length?<p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Primero registra una unidad inmobiliaria en este condominio.</p>:<form onSubmit={guardar} className="mt-5 grid gap-4 sm:grid-cols-2">
   <label className="grid gap-1 text-sm font-semibold text-slate-700">Nombre completo
    <input required minLength={3} maxLength={160} value={nombre} onChange={e=>setNombre(e.target.value)} className="rounded-xl border border-slate-300 p-3" placeholder="Titular de la unidad"/></label>
   <label className="grid gap-1 text-sm font-semibold text-slate-700">Correo electrónico verificado posteriormente
    <input required type="email" maxLength={254} autoComplete="off" value={email} onChange={e=>setEmail(e.target.value)} className="rounded-xl border border-slate-300 p-3" placeholder="propietario@correo.com"/></label>
   <label className="grid gap-1 text-sm font-semibold text-slate-700">Unidad a vincular
    <select required value={inmueble} onChange={e=>setInmueble(e.target.value)} className="rounded-xl border border-slate-300 bg-white p-3">{unidades.map(u=><option key={u.id} value={u.id}>{u.codigo}</option>)}</select>
   </label>
   <div className="flex items-end"><button type="submit" disabled={busy} className="w-full rounded-xl bg-sky-800 px-5 py-3 font-bold text-white hover:bg-sky-900 disabled:opacity-50 sm:w-auto">{busy?'Registrando…':'Registrar propietario'}</button></div>
  </form>}
  {notice?<p role={ok?'status':'alert'} className={'mt-4 rounded-xl p-3 text-sm '+(ok?'bg-emerald-50 text-emerald-800':'bg-amber-50 text-amber-900')}>{notice}</p>:null}
 </section>
}
