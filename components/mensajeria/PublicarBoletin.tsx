'use client'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {supabase} from '@/lib/supabase/client'

export function PublicarBoletin({condominio,id,titulo}:{condominio:string;id:string;titulo:string}){
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const router=useRouter()
 async function publicar(){
  if(busy||!window.confirm('¿Publicar este comunicado dentro de CondominPro? No se enviarán correos electrónicos.'))return
  setBusy(true);setMessage('')
  try{
   const {error}=await supabase.rpc('publicar_comunicado_panel',{p_condominio:condominio,p_comunicado:id})
   if(error){setMessage('No se pudo publicar. Comprueba que el comunicado siga en borrador y tengas permisos.');return}
   setMessage('Publicado en el panel; no se enviaron correos.')
   router.refresh()
  }catch{setMessage('No se pudo conectar con el servicio.')}finally{setBusy(false)}
 }
 return <div className="flex flex-col gap-1">
  <button type="button" disabled={busy} onClick={()=>void publicar()} aria-label={'Publicar '+titulo} className="rounded-lg bg-sky-800 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busy?'Publicando…':'Publicar en panel'}</button>
  {message?<p className="max-w-xs text-xs text-slate-600" role="status">{message}</p>:null}
 </div>
}
