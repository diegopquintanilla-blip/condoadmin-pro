'use client'

export type Reporte={
 anio:number;fecha_corte:string;saldo_total_pendiente:number;saldo_vencido:number;
 recibos_vencidos:number;recaudacion_anual:number;recibos_emitidos_anual:number;
 incidencias_abiertas:number;incidencias_prioridad_alta:number;
 tareas_pendientes:number;tareas_vencidas:number;
 serie_mensual:{mes:number;recaudacion_validada:number;recibos_emitidos:number;importe_emitido:number}[]
}
const meses=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const esc=(v:unknown)=>'"'+String(v??'').replace(/"/g,'""')+'"'
export function ExportarReporte({data,condominio}:{data:Reporte;condominio:string}){
 function csv(){
  const rows=[
   ['Condominio',condominio],['Año',data.anio],['Fecha de corte',data.fecha_corte],
   ['Saldo pendiente actual (PEN)',data.saldo_total_pendiente],
   ['Saldo vencido actual (PEN)',data.saldo_vencido],
   ['Recibos vencidos',data.recibos_vencidos],
   ['Recaudación validada del año (PEN)',data.recaudacion_anual],
   ['Recibos emitidos del año',data.recibos_emitidos_anual],
   ['Incidencias abiertas',data.incidencias_abiertas],
   ['Incidencias altas abiertas',data.incidencias_prioridad_alta],
   ['Tareas pendientes',data.tareas_pendientes],
   ['Tareas vencidas',data.tareas_vencidas],
   [],
   ['Mes','Recaudación validada (PEN)','Recibos emitidos','Importe emitido (PEN)'],
   ...data.serie_mensual.map(x=>[meses[x.mes-1],x.recaudacion_validada,x.recibos_emitidos,x.importe_emitido]),
  ]
  const body='\ufeff'+rows.map(r=>r.map(esc).join(';')).join('\r\n')
  const url=URL.createObjectURL(new Blob([body],{type:'text/csv;charset=utf-8;'}))
  const a=document.createElement('a');a.href=url;a.download='condominpro-reporte-'+data.anio+'.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="flex flex-wrap gap-2 print:hidden">
  <button type="button" onClick={csv} className="rounded-xl bg-sky-800 px-5 py-3 text-sm font-bold text-white hover:bg-sky-900">Exportar CSV (Excel)</button>
  <button type="button" onClick={()=>window.print()} className="rounded-xl border border-sky-800 bg-white px-5 py-3 text-sm font-bold text-sky-800 hover:bg-sky-50">Imprimir / guardar PDF</button>
 </div>
}
