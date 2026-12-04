import type { Metadata } from 'next'
import Link from 'next/link'
import { ProspectForm } from '@/components/marketing/ProspectForm'
import {
  ArrowRight, ArrowUpRight, BarChart3, Building2, CalendarDays,
  CheckCircle2, ChevronRight, ClipboardCheck, Cloud, FileText,
  Headphones, LayoutDashboard, LockKeyhole, Mail, Menu, MessageSquare,
  ShieldCheck, Sparkles, Users, WalletCards, Wrench,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Gestión inteligente de edificios y condominios | CondominPro',
  description: 'CondominPro centraliza residentes, finanzas, mantenimiento y comunicaciones en una plataforma cloud para administradoras de edificios y condominios en Perú.',
  alternates: { canonical: '/' },
}

const softwareStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'CondominPro',
  url: 'https://condominpro.com',
  description: 'Plataforma web para la gestión administrativa de edificios y condominios en Perú.',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  inLanguage: 'es-PE',
} as const

const benefits = [
  { icon: LayoutDashboard, title: 'Una operación más clara', text: 'Consulta la información administrativa de cada comunidad desde un solo espacio de trabajo.' },
  { icon: WalletCards, title: 'Finanzas organizadas', text: 'Gestiona recibos, pagos reportados y su seguimiento administrativo con mayor orden.' },
  { icon: MessageSquare, title: 'Comunicación centralizada', text: 'Mantén los comunicados, incidencias y documentación en canales de gestión definidos.' },
  { icon: ShieldCheck, title: 'Accesos diferenciados', text: 'Organiza la gestión con usuarios y permisos según sus responsabilidades.' },
]

const modules = [
  { icon: Building2, title: 'Inmuebles y unidades', text: 'Condominios, torres, unidades, estacionamientos y depósitos.' },
  { icon: Users, title: 'Residentes', text: 'Propietarios, ocupantes y datos de contacto organizados.' },
  { icon: WalletCards, title: 'Finanzas y cobranzas', text: 'Recibos, pagos reportados y gestión administrativa.' },
  { icon: Wrench, title: 'Mantenimiento', text: 'Registro, seguimiento y planificación de tareas.' },
  { icon: FileText, title: 'Comunicados', text: 'Documentación, boletines e información para la comunidad.' },
  { icon: ClipboardCheck, title: 'Incidencias', text: 'Registro y seguimiento de solicitudes operativas.' },
]

const audiences = [
  { number: '01', title: 'Administradoras de condominios', text: 'Concentra la información de las comunidades que administras y simplifica la coordinación del equipo.' },
  { number: '02', title: 'Edificios residenciales', text: 'Ordena la gestión cotidiana de unidades, residentes, mantenimiento y comunicaciones.' },
  { number: '03', title: 'Juntas de propietarios', text: 'Facilita una visión estructurada de los procesos administrativos y su seguimiento.' },
]

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="max-w-3xl">
      <p className="mb-4 text-xs font-extrabold uppercase tracking-[.24em] text-[#167e86]">{eyebrow}</p>
      <h2 className="text-3xl font-extrabold tracking-[-.04em] text-[#14243b] sm:text-4xl lg:text-[2.9rem] lg:leading-[1.13]">{title}</h2>
      <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">{description}</p>
    </div>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f7f9fa] text-[#14243b]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareStructuredData).replace(/</g, '\\u003c') }} />

      <div className="bg-[#10283e] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white/85">
        Tecnología cloud para una administración más eficiente en Perú
        <Link href="/demo" className="ml-2 inline-flex items-center gap-1 font-bold text-[#9de4db] hover:text-white">Explorar demo <ArrowUpRight className="h-3 w-3" /></Link>
      </div>

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="CondominPro, inicio">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142f49] text-[#a3e6dc]"><Building2 className="h-6 w-6" /></span>
            <span><span className="block text-xl font-black tracking-[-.05em]">Condomin<span className="text-[#168b8e]">Pro</span></span><span className="block text-[10px] font-semibold uppercase tracking-[.12em] text-slate-500">Gestión inteligente</span></span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-7 text-sm font-semibold text-slate-600 lg:flex">
            <a href="#plataforma" className="transition hover:text-[#168b8e]">Plataforma</a>
            <a href="#beneficios" className="transition hover:text-[#168b8e]">Beneficios</a>
            <a href="#soluciones" className="transition hover:text-[#168b8e]">Soluciones</a>
            <a href="#modulos" className="transition hover:text-[#168b8e]">Funcionalidades</a>
            <a href="#contacto" className="transition hover:text-[#168b8e]">Contacto</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/login" className="hidden text-sm font-bold text-slate-700 hover:text-[#168b8e] sm:inline">Acceso clientes</Link>
            <Link href="/demo" className="inline-flex items-center gap-2 rounded-full bg-[#173e58] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#0e6370] sm:px-5 sm:text-sm">Ver demostración <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <details className="group border-t border-slate-100 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-center gap-2 px-5 py-2 text-xs font-bold uppercase tracking-wider text-slate-600"><Menu className="h-4 w-4" /> Explorar secciones</summary>
          <nav aria-label="Navegación móvil" className="grid gap-1 border-t border-slate-100 bg-white px-5 py-3 text-sm font-semibold">
            <a href="#plataforma" className="rounded-lg p-2 hover:bg-slate-50">Plataforma</a>
            <a href="#beneficios" className="rounded-lg p-2 hover:bg-slate-50">Beneficios</a>
            <a href="#soluciones" className="rounded-lg p-2 hover:bg-slate-50">Soluciones</a>
            <a href="#modulos" className="rounded-lg p-2 hover:bg-slate-50">Funcionalidades</a>
            <a href="#contacto" className="rounded-lg p-2 hover:bg-slate-50">Contacto</a>
            <Link href="/login" className="rounded-lg p-2 hover:bg-slate-50">Acceso clientes</Link>
          </nav>
        </details>
      </header>

      <section className="relative isolate overflow-hidden bg-[#10283e] text-white">
        <div className="absolute inset-0 opacity-70" style={{backgroundImage:"linear-gradient(90deg,rgba(11,34,53,.98) 0%,rgba(11,34,53,.90) 42%,rgba(11,34,53,.42) 100%),url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=2000&q=85')",backgroundPosition:'center',backgroundSize:'cover'}} aria-hidden="true" />
        <div className="absolute right-[-11rem] top-[-9rem] h-[32rem] w-[32rem] rounded-full bg-[#25b7af]/15 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:py-28">
          <div className="max-w-2xl">
            <p className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#9de4db]/35 bg-white/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.17em] text-[#b3eee5]"><Sparkles className="h-4 w-4" /> Software de gestión inmobiliaria</p>
            <h1 className="text-4xl font-black leading-[1.09] tracking-[-.055em] sm:text-5xl lg:text-[4.3rem]">Una nueva forma de administrar <span className="text-[#a4e9df]">edificios y condominios.</span></h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">Toda la información de tu comunidad, mejor organizada. Centraliza residentes, finanzas, mantenimiento e incidencias en una plataforma web diseñada para una gestión profesional.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/demo" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#a4e9df] px-7 py-4 text-sm font-extrabold text-[#10283e] shadow-lg transition hover:bg-white">Explorar plataforma <ArrowRight className="h-4 w-4" /></Link>
              <a href="#contacto" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 px-7 py-4 text-sm font-bold text-white transition hover:bg-white/10">Solicitar asesoría <ArrowUpRight className="h-4 w-4" /></a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/20 pt-7 text-sm text-white/80">
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#a4e9df]" /> Plataforma web</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#a4e9df]" /> Gestión centralizada</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#a4e9df]" /> Usuarios por roles</span>
            </div>
          </div>
          <div className="relative lg:pl-4">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#52d6c8]/15 blur-3xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/20 bg-white text-[#14243b] shadow-[0_35px_90px_rgba(0,0,0,.35)]">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><span className="flex items-center gap-2 text-sm font-black"><LayoutDashboard className="h-5 w-5 text-[#168b8e]"/> CondominPro</span><span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">Vista ilustrativa</span></div>
              <div className="bg-[#f5f8f9] p-5 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">Centro de gestión</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">Todo bajo control</h2>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {[{icon:Building2,label:'Inmuebles',note:'Unidades y edificios'},{icon:WalletCards,label:'Finanzas',note:'Cobranzas y pagos'},{icon:Wrench,label:'Operaciones',note:'Mantenimiento'},{icon:Users,label:'Residentes',note:'Comunidad'}].map(item=><div key={item.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><item.icon className="h-6 w-6 text-[#168b8e]"/><p className="mt-4 text-sm font-extrabold">{item.label}</p><p className="mt-1 text-xs text-slate-500">{item.note}</p></div>)}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#163b52] px-4 py-4 text-white"><span className="text-xs font-semibold">Conoce el sistema desde adentro</span><Link href="/demo" className="inline-flex items-center gap-1 text-xs font-black text-[#a4e9df]">Abrir demo <ArrowRight className="h-4 w-4"/></Link></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="plataforma" className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-18 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-20 lg:py-24">
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[#e9f4f6] shadow-xl shadow-slate-200/70">
            <div
              className="h-72 bg-cover bg-center sm:h-[27rem]"
              role="img"
              aria-label="Edificio residencial contemporáneo de fachada clara bajo cielo azul"
              style={{
                // La fotografía propia aparece en cuanto se incorpore a /public/images.
                // La imagen anterior permanece como respaldo para evitar una sección vacía.
                backgroundImage: "url('/images/condominpro-fachada-portada.webp'), url('https://images.unsplash.com/photo-1754765297352-c63d9713895d?auto=format&fit=crop&w=1400&q=85')",
                backgroundPosition: 'center 38%, center 46%',
              }}
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/80 bg-white/90 p-4 text-[#14243b] shadow-[0_12px_40px_rgba(20,36,59,.12)] backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[82%] sm:p-5">
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#167e86]">Nuestra propuesta</p>
              <p className="mt-2 text-lg font-extrabold leading-snug sm:text-xl">Menos dispersión. Más control de la gestión.</p>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Tecnología que simplifica" title="La administración necesita información clara, no más tareas manuales." description="CondominPro ayuda a organizar los procesos cotidianos de edificios y condominios desde un entorno digital, con información accesible para los equipos responsables." />
            <div className="mt-7 grid gap-4 text-sm font-semibold text-slate-700 sm:grid-cols-2">
              {['Gestión desde la nube','Información por comunidad','Seguimiento administrativo','Una experiencia más ordenada'].map(t=><div key={t} className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-[#168b8e]"/>{t}</div>)}
            </div>
            <Link href="/demo" className="mt-9 inline-flex items-center gap-2 font-extrabold text-[#0e7880] hover:text-[#10283e]">Conoce la experiencia CondominPro <ArrowRight className="h-4 w-4"/></Link>
          </div>
        </div>
      </section>

      <section id="beneficios" className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-24">
        <SectionHeading eyebrow="Por qué CondominPro" title="Herramientas para administrar con mayor claridad." description="Unificamos procesos clave para que la información esté organizada y el equipo pueda concentrarse en la operación." />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({icon:Icon,title,text})=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"><span className="flex h-13 w-13 items-center justify-center rounded-xl bg-[#e5f5f2] text-[#147c83]"><Icon className="h-6 w-6" /></span><h3 className="mt-6 text-lg font-extrabold">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{text}</p></article>)}
        </div>
      </section>

      <section id="soluciones" className="bg-[#10283e] text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-24">
          <div className="max-w-3xl"><p className="mb-4 text-xs font-extrabold uppercase tracking-[.24em] text-[#a4e9df]">Para cada tipo de gestión</p><h2 className="text-3xl font-black tracking-[-.04em] sm:text-4xl">Una plataforma. Distintas comunidades.</h2><p className="mt-5 text-base leading-8 text-slate-300">Una estructura flexible para organizar distintas necesidades administrativas sin perder la visión general.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {audiences.map(item=><article key={item.number} className="rounded-2xl border border-white/15 bg-white/[.06] p-7"><p className="text-xs font-black tracking-[.2em] text-[#a4e9df]">{item.number}</p><h3 className="mt-6 text-xl font-extrabold">{item.title}</h3><p className="mt-4 text-sm leading-7 text-slate-300">{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section id="modulos" className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading eyebrow="Funcionalidades" title="Lo esencial para una gestión conectada." description="Explora las áreas principales de la plataforma y conoce cómo se integra cada proceso administrativo." />
          <Link href="/demo" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#147c83] px-5 py-3 text-sm font-extrabold text-[#147c83] hover:bg-[#e5f5f2]">Ver demo de funcionalidades <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(({icon:Icon,title,text})=><article key={title} className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#168b8e]/50 hover:shadow-md"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e9f5f3] text-[#147c83]"><Icon className="h-6 w-6" /></span><div><h3 className="font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div></article>)}
        </div>
        <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold text-[#167e86]"><Link className="inline-flex items-center gap-1 hover:underline" href="/software-administracion-condominios">Software para condominios <ChevronRight className="h-4 w-4"/></Link><Link className="inline-flex items-center gap-1 hover:underline" href="/gestion-edificios-residenciales">Gestión de edificios residenciales <ChevronRight className="h-4 w-4"/></Link></div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:px-8 md:grid-cols-3">
          {[{icon:Cloud,title:'Acceso web',text:'Tu operación administrativa desde un entorno cloud.'},{icon:LockKeyhole,title:'Organización por roles',text:'Accesos diferenciados para los responsables de la gestión.'},{icon:Headphones,title:'Acompañamiento comercial',text:'Conversemos sobre las necesidades de tu comunidad.'}].map(({icon:Icon,title,text})=><div key={title} className="flex items-start gap-4"><Icon className="h-8 w-8 shrink-0 text-[#168b8e]"/><div><h3 className="font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div></div>)}
        </div>
      </section>

      <section id="contacto" className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-24">
        <div className="overflow-hidden rounded-[2rem] bg-[#12384f] text-white shadow-2xl">
          <div className="grid lg:grid-cols-[1fr_.95fr]">
            <div className="relative p-8 sm:p-12 lg:p-14">
              <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-[#2bbeb2]/15 blur-3xl" aria-hidden="true"/>
              <div className="relative"><p className="text-xs font-extrabold uppercase tracking-[.24em] text-[#a4e9df]">Hablemos de tu proyecto</p><h2 className="mt-5 max-w-xl text-3xl font-black tracking-[-.045em] sm:text-4xl">Da el siguiente paso hacia una administración más inteligente.</h2><p className="mt-6 max-w-lg text-base leading-8 text-slate-200">Cuéntanos qué tipo de edificio o condominio administras. Conoce cómo CondominPro puede adaptarse a tus procesos y explora nuestra demostración.</p><Link href="/demo" className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 font-bold hover:bg-white/10">Explorar demo sin registro <ArrowUpRight className="h-4 w-4"/></Link><div className="mt-12 flex items-center gap-3 text-sm text-slate-300"><Mail className="h-5 w-5 text-[#a4e9df]"/> Consultas comerciales mediante el formulario</div></div>
            </div>
            <div className="bg-white p-7 text-[#14243b] sm:p-10 lg:p-12"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#167e86]">Contacto comercial</p><h3 className="mt-3 text-2xl font-black tracking-tight">Solicita información</h3><p className="mt-3 text-sm leading-7 text-slate-600">Déjanos tus datos y los detalles de la comunidad para atender tu solicitud.</p><ProspectForm /></div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0e2437] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-9 px-6 py-12 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr]">
          <div><Link href="/" className="inline-flex items-center gap-2 text-xl font-black text-white"><Building2 className="h-6 w-6 text-[#a4e9df]"/> CondominPro</Link><p className="mt-4 max-w-sm text-sm leading-7">Gestión inteligente de edificios y condominios. Tecnología para organizar una administración moderna.</p></div>
          <div><p className="mb-4 text-sm font-extrabold text-white">Explorar</p><div className="grid gap-3 text-sm"><a href="#beneficios" className="hover:text-white">Beneficios</a><a href="#modulos" className="hover:text-white">Funcionalidades</a><Link href="/demo" className="hover:text-white">Demostración</Link></div></div>
          <div><p className="mb-4 text-sm font-extrabold text-white">CondominPro</p><div className="grid gap-3 text-sm"><Link href="/login" className="hover:text-white">Acceso a clientes</Link><a href="#contacto" className="hover:text-white">Contacto</a><Link href="/software-administracion-condominios" className="hover:text-white">Software para condominios</Link></div></div>
        </div>
        <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-slate-400">© {new Date().getFullYear()} CondominPro. Todos los derechos reservados.</div>
      </footer>
    </main>
  )
}
