import Link from 'next/link'
import {redirect} from 'next/navigation'
import {ArrowLeft,UserRoundCheck} from 'lucide-react'
import {createSupabaseServerClient} from '@/lib/supabase/server'
import {VincularPropietario} from '@/components/acceso/VincularPropietario'
import {RegistrarPropietario} from '@/components/acceso/RegistrarPropietario'

export const metadata={title:'Acceso propietarios | CondominPro'}

export default async function PortalPropietariosAdmin({searchParams}:{
 searchParams:Promise<{condominio?:string;pagina?:string}>
}){
 const db=await createSupabaseServerClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user)redirect('/login')
 const {data:members,error:accessError}=await db.from('condominio_usuarios').select('condominio_id,role')
  .eq('user_id',user.id).eq('is_active',true)
 if(accessError)return <main role="alert" className="rounded-xl bg-red-50 p-6">No fue posible verificar los permisos.</main>
 const allowed=(members??[]).filter(m=>['admin','super_admin'].includes(String(m.role)))
 const ids=allowed.map(m=>String(m.condominio_id))
 const params=await searchParams
 const current=params.condominio&&ids.includes(params.condominio)?params.condominio:ids[0]
 const pagina=Math.max(1,Math.min(10000,Number.parseInt(params.pagina||'1',10)||1))
 const perPage=25
 const [condos,owners,properties]=await Promise.all([
  ids.length?db.from('condominios').select('id,nombre').in('id',ids):Promise.resolve({data:[],error:null}),
  current?db.from('propietarios').select('id,full_name,email,estado,inmueble_id',{count:'exact'})
   .eq('condominio_id',current).order('full_name').range((pagina-1)*perPage,pagina*perPage-1):Promise.resolve({data:[],count:0,error:null}),
  current?db.from('inmuebles').select('id,codigo',{count:'exact'}).eq('condominio_id',current).eq('estado','activo').order('codigo').limit(500):Promise.resolve({data:[],count:0,error:null}),
 ])
 const names=new Map((condos.data??[]).map(x=>[String(x.id),String(x.nombre)]))
 function href(id:string,page=1){return '?'+new URLSearchParams({condominio:id,pagina:String(page)})}
 return <main className="mx-auto max-w-7xl space-y-6">
  <header className="rounded-[28px] bg-gradient-to-r from-[#0b2446] to-[#087c9e] p-8 text-white shadow-lg">
   <Link href={'/modulos/control-acceso'+(current?'?condominio='+encodeURIComponent(current):'')} className="inline-flex items-center gap-2 text-sm text-sky-100"><ArrowLeft size={16}/> Control de acceso</Link>
   <h1 className="mt-4 flex items-center gap-3 text-3xl font-extrabold"><UserRoundCheck/> Acceso de propietarios</h1>
   <p className="mt-2 text-sm text-sky-100">Autoriza cuentas existentes y confirmadas para consultar exclusivamente sus unidades y movimientos.</p>
  </header>
  {!ids.length?<p className="rounded-xl bg-white p-6 text-sm">Esta función requiere rol de administrador o superadministrador.</p>:null}
  {ids.length>1?<nav className="flex flex-wrap gap-2">{ids.map(x=><Link key={x} href={href(x)} className={'rounded-xl border px-4 py-2 text-sm font-semibold '+(x===current?'bg-sky-800 text-white':'bg-white')}>{names.get(x)??x.slice(0,8)}</Link>)}</nav>:null}
  {current&&(properties.error||(properties.count??0)>500)?<p role="alert" className="rounded-xl bg-red-50 p-5 text-sm text-red-800">No es posible cargar el catálogo completo de unidades. Verifica el inventario antes de registrar titulares.</p>:current?<RegistrarPropietario key={current} condominioId={current} unidades={(properties.data??[]).map(u=>({id:String(u.id),codigo:String(u.codigo)}))}/>:null}
  {current?<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
   <h2 className="text-lg font-bold">Titulares registrados · {owners.count??0}</h2>
   <p className="mt-2 text-sm text-slate-600">Antes de habilitar, comprueba que la ficha tenga inmueble asociado, esté activa y tenga el mismo correo que la cuenta confirmada. No se crea ninguna cuenta automáticamente.</p>
   {owners.error?<p role="alert" className="mt-3 text-sm text-red-700">No se pudo consultar el padrón de propietarios.</p>:owners.data?.length?<div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="bg-slate-50"><tr>{['Propietario','Correo de la ficha','Estado','Vínculo de unidad','Acción'].map(t=><th scope="col" key={t} className="p-3">{t}</th>)}</tr></thead>
    <tbody>{owners.data.map(o=><tr key={o.id} className="border-t"><th scope="row" className="p-3 font-semibold">{o.full_name}</th><td className="p-3">{o.email||'Sin correo'}</td><td className="p-3">{String(o.estado)}</td><td className="p-3">{o.inmueble_id?'Registrado':'No vinculado'}</td><td className="p-3"><VincularPropietario key={o.id} id={String(o.id)} condominioId={current} habilitado={Boolean(o.email&&o.inmueble_id&&o.estado==='activo')}/></td></tr>)}</tbody>
   </table></div>:<p className="mt-4 text-sm text-slate-600">Todavía no hay propietarios registrados para este condominio.</p>}
  </section>:null}
  {current&&(owners.count??0)>perPage?<nav className="flex gap-3 text-sm">{pagina>1?<Link className="rounded-lg border bg-white px-4 py-2" href={href(current,pagina-1)}>Anterior</Link>:null}{pagina*perPage<(owners.count??0)?<Link className="rounded-lg border bg-white px-4 py-2" href={href(current,pagina+1)}>Siguiente</Link>:null}</nav>:null}
  <p className="text-sm text-slate-500">El acceso es de solo lectura. Los pagos, recibos y comunicados se calculan en el servidor a partir de unidades autorizadas; no se otorga un rol administrativo al propietario.</p>
 </main>
}
