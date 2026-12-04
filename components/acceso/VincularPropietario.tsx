'use client'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {ShieldCheck} from 'lucide-react'
import {supabase} from '@/lib/supabase/client'

export function VincularPropietario({id,condominioId,habilitado}:{id:string;condominioId:string;habilitado:boolean}){
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 const [ok,setOk]=useState(false)
 const router=useRouter()
 async function vincular(){
  if(!habilitado||busy)return
  setBusy(true);setNotice('');setOk(false)
  try{
   const {error}=await supabase.rpc('portal_vincular_propietario',{p_condominio:condominioId,p_propietario:id})
   if(error){
    const message=error.message||''
    setNotice(message.includes('CUENTA_CONFIRMADA_NO_ENCONTRADA')?'No hay cuenta registrada con ese correo confirmado.':message.includes('SIN_PERMISOS')?'No tienes permisos para vincular a este propietario.':message.includes('PROPIETARIO_NO_APTO')?'La ficha no está activa o no tiene inmueble válido.':'No se pudo completar la vinculación. Verifica la ficha del propietario.')
   }else{
    setOk(true);setNotice('Cuenta verificada y acceso al portal habilitado.');router.refresh()
   }
  }catch{setNotice('No fue posible contactar el servicio de acceso.')}finally{setBusy(false)}
 }
 return <div className="flex min-w-44 flex-col items-start gap-2">
  <button type="button" disabled={!habilitado||busy} onClick={()=>void vincular()} className="inline-flex items-center gap-2 rounded-lg bg-sky-800 px-3 py-2 text-xs font-bold text-white hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-50">
   <ShieldCheck size={15} aria-hidden="true"/>{busy?'Validando…':'Habilitar portal'}
  </button>
  {notice?<p role={ok?'status':'alert'} className={'max-w-64 text-xs '+(ok?'text-emerald-700':'text-amber-800')}>{notice}</p>:null}
 </div>
}
