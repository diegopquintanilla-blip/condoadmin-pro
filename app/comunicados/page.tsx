import Link from 'next/link'
import {redirect} from 'next/navigation'
import {MessageSquare,ArrowLeft} from 'lucide-react'
import {createSupabaseServerClient} from '@/lib/supabase/server'
export const metadata={title:'Comunicados del condominio | CondominPro',robots:{index:false,follow:false}}

export default async function ComunicadosPage({searchParams}:{searchParams:Promise<{condominio?:string;pagina?:string}>}){
 const db=await createSupabaseServerClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)redirect('/login')
 const {data:members,error:membershipError}=await db.from('condominio_usuarios')
  .select('condominio_id,role').eq('user_id',user.id).eq('is_active',true)
 if(membershipError)return <main role="alert" className="rounded-lg bg-red-50 p-6 text-red-800">No es posible comprobar los permisos.</main>
 const ids=(members??[]).map(m=>String(m.condominio_id))
 const params=await searchParams
 const id=params.condominio&&ids.includes(params.condominio)?params.condominio:ids[0]
 const pagina=Math.max(1,Math.min(10000,Number.parseInt(params.pagina||'1',10)||1))
 const limite=20
 const [condos,notices]=await Promise.all([
  ids.length?db.from('condominios').select('id,nombre').in('id',ids):Promise.resolve({data:[],error:null}),
  id?db.from('comunicados').select('id,titulo,contenido,created_at,prioridad',{count:'exact'})
   .eq('condominio_id',id).eq('estado','publicado')
   .in('destinatario_tipo',['todos','propietarios'])
   .order('created_at',{ascending:false}).order('id').range((pagina-1)*limite,pagina*limite-1):
   Promise.resolve({data:[],count:0,error:null})
 ])
 const names=new Map((condos.data??[]).map(c=>[String(c.id),String(c.nombre)]))
 const route=(c:string,p=1)=>'?'+new URLSearchParams({condominio:c,pagina:String(p)})
 return <main className="mx-auto max-w-5xl space-y-6">
  <header className="rounded-[28px] bg-gradient-to-r from-[#0b2446] to-[#087c9e] p-8 text-white shadow-lg">
   <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-sky-100"><ArrowLeft size={16}/> Dashboard</Link>
   <h1 className="mt-4 flex items-center gap-3 text-3xl font-extrabold"><MessageSquare/> Comunicados de mi condominio</h1>
   <p className="mt-2 text-sm text-sky-100">Información publicada por administración. Los borradores no aparecen en este espacio.</p>
  </header>
  {ids.length>1?<nav className="flex flex-wrap gap-2">{ids.map(x=><Link key={x} href={route(x)} className={'rounded-xl border px-4 py-2 font-semibold '+(x===id?'bg-sky-800 text-white':'bg-white')}>{names.get(x)||x.slice(0,8)}</Link>)}</nav>:null}
  {!id?<p className="rounded-xl bg-white p-5">No tienes un condominio autorizado.</p>:null}
  {notices.error?<p role="alert" className="rounded-xl bg-red-50 p-5 text-red-800">No fue posible cargar los comunicados.</p>:null}
  {!notices.error&&id?<section className="space-y-4">
   {(notices.data??[]).map(n=><article key={n.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-start justify-between gap-3"><h2 className="text-lg font-bold">{n.titulo}</h2>{n.prioridad==='alta'?<span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">Prioritario</span>:null}</div>
    <p className="mt-2 text-xs text-slate-500">{new Date(n.created_at).toLocaleDateString('es-PE',{timeZone:'America/Lima'})}</p>
    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{n.contenido||'Sin contenido'}</p>
   </article>)}
   {!notices.data?.length?<p className="rounded-xl bg-white p-5 text-sm text-slate-600">Aún no hay comunicados publicados.</p>:null}
   {(notices.count??0)>limite?<nav className="flex gap-3">{pagina>1?<Link href={route(id,pagina-1)} className="rounded-lg border bg-white px-4 py-2">Anterior</Link>:null}{pagina*limite<(notices.count??0)?<Link href={route(id,pagina+1)} className="rounded-lg border bg-white px-4 py-2">Siguiente</Link>:null}</nav>:null}
  </section>:null}
 </main>
}
