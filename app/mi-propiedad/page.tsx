import Link from 'next/link'
import {redirect} from 'next/navigation'
import {Building2,Wallet,ReceiptText,BadgeCheck,MessageSquare,ShieldCheck,ArrowLeft,Home} from 'lucide-react'
import {createSupabaseServerClient} from '@/lib/supabase/server'
import {SessionHeader} from '@/components/SessionHeader'

type Unidad={condominio_id:string;inmueble_id:string;condominio:string;unidad:string;propietario:string}
type Recibo={id:string;condominio_id:string;inmueble_id:string;codigo:string|null;periodo:string|null;fecha_vencimiento:string|null;total:number;pagado:number;saldo:number;estado:string}
type Pago={id:string;recibo_id:string;fecha_pago:string|null;monto:number;estado:string;recibo_codigo:string|null}
type Comunicado={id:string;condominio_id:string;titulo:string;contenido:string|null;created_at:string}
type Portal={unidades:Unidad[];saldo_pendiente:number;recibos:Recibo[];pagos:Pago[];comunicados:Comunicado[]}

const soles=new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'})
const money=(value:unknown)=>soles.format(Number(value??0))
const fecha=(value:string|null)=>value?value.slice(0,10):'—'

export const metadata={title:'Mi propiedad | CondominPro',robots:{index:false,follow:false}}

export default async function MiPropiedadPage(){
 const db=await createSupabaseServerClient()
 const {data:{user},error:authError}=await db.auth.getUser()
 if(!user||authError)redirect('/login?destino=propietario')
 const {data,error}=await db.rpc('portal_propietario_resumen')
 const portal=!error&&data?data as Portal:null
 const unidades=portal?.unidades??[]
 const recibos=portal?.recibos??[]
 const pagos=portal?.pagos??[]
 const comunicados=portal?.comunicados??[]

 return <main className="min-h-screen bg-[#f0f4f9] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
  <div className="mx-auto max-w-7xl space-y-6">
   <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center gap-3"><span className="rounded-xl bg-[#0c4678] p-3 text-white"><Building2 size={23}/></span><div><strong className="block text-lg font-extrabold text-[#0b3151]">CondominPro</strong><span className="block text-xs text-slate-500">Portal privado del propietario</span></div></div>
    <SessionHeader/>
   </header>
   <section className="rounded-[26px] bg-gradient-to-r from-[#0b2446] to-[#087c9e] p-7 text-white shadow-lg sm:p-9">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-200">Mi comunidad</p>
    <h1 className="mt-3 text-3xl font-extrabold">Mi propiedad</h1>
    <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Consulta tus unidades vinculadas, recibos, pagos y comunicados publicados por la administración. Tus datos están protegidos por permisos personales.</p>
   </section>
   {error?<section role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900"><h2 className="font-bold">No fue posible cargar tu información</h2><p className="mt-2 text-sm">Verifica tu sesión o comunícate con la administración. No se muestran datos estimados.</p></section>:null}
   {!error&&!unidades.length?<section className="rounded-2xl border border-amber-200 bg-white p-7 shadow-sm">
    <div className="flex items-center gap-3"><ShieldCheck className="text-sky-700"/><h2 className="text-xl font-bold">Aún no hay unidades vinculadas a tu cuenta</h2></div>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">Solicita a la administración que registre tu correo en la ficha del propietario y habilite el acceso. La cuenta debe usar exactamente ese correo y tenerlo confirmado. No se asignan unidades de forma automática por nombre o documento.</p>
    <Link href="/" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-sky-800 underline"><ArrowLeft size={15}/> Volver a CondominPro</Link>
   </section>:null}
   {portal&&unidades.length>0?<>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
     <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><Wallet className="text-sky-700"/><p className="mt-4 text-sm text-slate-600">Saldo pendiente de mis unidades</p><strong className="mt-2 block text-3xl font-extrabold tabular-nums">{money(portal.saldo_pendiente)}</strong><p className="mt-2 text-xs text-slate-500">Recibos no anulados menos pagos validados; no equivale a saldo bancario.</p></div>
     <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><Home className="text-sky-700"/><p className="mt-4 text-sm text-slate-600">Unidades vinculadas</p><strong className="mt-2 block text-3xl font-extrabold tabular-nums">{unidades.length}</strong><p className="mt-2 text-xs text-slate-500">Solo propiedades autorizadas y vigentes.</p></div>
     <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><ReceiptText className="text-sky-700"/><p className="mt-4 text-sm text-slate-600">Recibos visibles</p><strong className="mt-2 block text-3xl font-extrabold tabular-nums">{recibos.length}</strong><p className="mt-2 text-xs text-slate-500">Hasta 50 recibos recientes por cuenta.</p></div>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
     <h2 className="text-xl font-bold">Mis unidades</h2>
     <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{unidades.map(x=><div key={x.condominio_id+'-'+x.inmueble_id} className="rounded-xl border border-sky-100 bg-sky-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-sky-800">{x.condominio}</p><strong className="mt-2 block text-lg">Unidad {x.unidad}</strong><p className="mt-1 text-sm text-slate-600">{x.propietario}</p></div>)}</div>
    </section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
     <div className="flex items-center gap-2 p-6"><ReceiptText className="text-sky-700"/><h2 className="text-xl font-bold">Mis recibos</h2></div>
     {recibos.length?<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-700"><tr>{['Recibo','Periodo','Vencimiento','Total','Pagado','Saldo'].map(t=><th key={t} className="whitespace-nowrap p-4">{t}</th>)}</tr></thead><tbody>{recibos.map(r=><tr key={r.id} className="border-t"><td className="p-4 font-semibold">{r.codigo||r.id.slice(0,8)}</td><td className="p-4">{r.periodo??'—'}</td><td className="p-4">{fecha(r.fecha_vencimiento)}</td><td className="p-4">{money(r.total)}</td><td className="p-4">{money(r.pagado)}</td><td className="p-4 font-bold">{money(r.saldo)}</td></tr>)}</tbody></table></div>:<p className="px-6 pb-6 text-sm text-slate-600">No hay recibos asociados a tus unidades.</p>}
    </section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
     <div className="flex items-center gap-2 p-6"><BadgeCheck className="text-sky-700"/><h2 className="text-xl font-bold">Mis pagos registrados</h2></div>
     {pagos.length?<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr>{['Fecha','Recibo','Importe','Validación'].map(t=><th key={t} className="p-4">{t}</th>)}</tr></thead><tbody>{pagos.map(p=><tr key={p.id} className="border-t"><td className="p-4">{fecha(p.fecha_pago)}</td><td className="p-4">{p.recibo_codigo??'—'}</td><td className="p-4">{money(p.monto)}</td><td className="p-4 font-medium">{p.estado.replaceAll('_',' ')}</td></tr>)}</tbody></table></div>:<p className="px-6 pb-6 text-sm text-slate-600">No hay pagos asociados a estos recibos.</p>}
     <p className="border-t px-6 py-4 text-xs text-slate-500">Los pagos pendientes de validación no reducen el saldo del recibo hasta ser aprobados por administración.</p>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
     <div className="flex items-center gap-2"><MessageSquare className="text-sky-700"/><h2 className="text-xl font-bold">Comunicados de mi condominio</h2></div>
     {comunicados.length?<div className="mt-4 space-y-3">{comunicados.map(c=><article key={c.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><h3 className="font-bold">{c.titulo}</h3><p className="mt-1 text-xs text-slate-500">{fecha(c.created_at)}</p><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{c.contenido??'Sin contenido'}</p></article>)}</div>:<p className="mt-4 text-sm text-slate-600">No hay comunicados publicados para propietarios.</p>}
    </section>
    <p className="text-xs text-slate-500">Esta primera versión es de consulta. Las reservas, solicitudes y pagos en línea se habilitarán después de completar sus controles y pruebas.</p>
   </>:null}
  </div>
 </main>
}
