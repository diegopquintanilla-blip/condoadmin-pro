import Link from 'next/link'
import {ArrowUpRight,AlertTriangle,CheckCircle2,Clock3,ClipboardList,ShieldCheck} from 'lucide-react'

export type PriorityMetrics={
  pagosPorValidar:number|null
  incidenciasAbiertas:number|null
  tareasPendientes:number|null
  tareasVencidas:number|null
}
type Props={condominio:string;metrics:PriorityMetrics;canValidatePayments:boolean}

export function DashboardPriorities({condominio,metrics,canValidatePayments}:Props){
  const scope='?condominio='+encodeURIComponent(condominio)
  const cards=[
    ...(canValidatePayments?[{
      title:'Pagos por validar',value:metrics.pagosPorValidar,
      help:'Comprobantes que requieren revisión administrativa',
      href:'/finanzas'+scope+'#validar-pagos',Icon:ShieldCheck
    }]:[]),
    {title:'Incidencias abiertas',value:metrics.incidenciasAbiertas,
      help:'Solicitudes abiertas o en proceso',href:'/operaciones/incidencias'+scope,Icon:AlertTriangle},
    {title:'Tareas pendientes',value:metrics.tareasPendientes,
      help:'Actividades pendientes o en proceso',href:'/operaciones/tareas'+scope,Icon:ClipboardList},
    {title:'Tareas vencidas',value:metrics.tareasVencidas,
      help:'Sin terminar y con fecha programada anterior a hoy (Lima)',href:'/operaciones/tareas'+scope,Icon:Clock3},
  ]
  const withIssues=cards.filter(x=>x.value!==null&&x.value>0).length
  const unavailable=cards.some(x=>x.value===null)
  return <section aria-labelledby="dashboard-prioridades" className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.14em] text-sky-800">Centro de prioridades</p>
        <h2 id="dashboard-prioridades" className="mt-2 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">Lo que requiere tu atención</h2>
        <p className="mt-1 text-sm text-slate-600">Indicadores del condominio seleccionado. Abre cada módulo para gestionar los registros.</p>
      </div>
      <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
        {withIssues>0?<AlertTriangle size={15} aria-hidden="true"/>:<CheckCircle2 size={15} aria-hidden="true"/>}
        {unavailable?'Información parcial':withIssues>0?withIssues+' categorías con pendientes':'Sin pendientes detectados'}
      </span>
    </div>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({title,value,help,href,Icon})=><Link href={href} key={title}
        className="group flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-sky-400 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700">
        <div className="flex items-center justify-between gap-3">
          <Icon size={22} className={value!==null&&value>0?'text-amber-700':'text-sky-700'} aria-hidden="true"/>
          <ArrowUpRight size={17} className="text-slate-400 group-hover:text-sky-800" aria-hidden="true"/>
        </div>
        <strong className="mt-4 text-3xl font-extrabold tabular-nums text-slate-950">{value===null?'—':value.toLocaleString('es-PE')}</strong>
        <span className="mt-1 text-sm font-bold text-slate-900">{title}</span>
        <span className="mt-2 text-xs leading-5 text-slate-600">{value===null?'Dato no disponible · Revisa permisos o conexión':help}</span>
      </Link>)}
    </div>
    <p className="mt-4 text-xs text-slate-500">Las cifras se consultan directamente en Supabase, respetando el condominio activo y sus políticas de acceso. Los registros sin fecha no se consideran vencidos.</p>
  </section>
}
