import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

import {ProspectForm} from '@/components/marketing/ProspectForm'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  BarChart3,
  Clock3,
  Sparkles,
  UserRoundCheck,
  ChevronRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  LockKeyhole,
  Mail,
  MessageSquareWarning,
  Phone,
  ShieldCheck,
  Users,
  WalletCards,
} from 'lucide-react'

const softwareStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'CondominPro',
  url: 'https://condominpro.com',
  description: 'Plataforma web para la gestión administrativa de edificios y condominios en Perú: residentes, inmuebles, recibos, incidencias y comunicados.',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  inLanguage: 'es-PE',
  featureList: [
    'Gestión de residentes e inmuebles',
    'Registro y seguimiento de recibos y pagos reportados',
    'Gestión administrativa de incidencias',
    'Comunicados y documentación',
  ],
} as const

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f5f8fb] text-[#152033]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareStructuredData).replace(/</g, '\\u003c'),
        }}
      />
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1f4b7a] text-white shadow-sm sm:h-12 sm:w-12">
              <Building2 className="h-7 w-7" />
            </div>

            <div>
              <p className="text-lg font-bold leading-tight text-slate-900">
                Condomin-Pro
              </p>
              <p className="hidden text-sm text-slate-500 sm:block">
                Gestión inteligente de condominios
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 lg:flex">
            <a href="#beneficios" className="transition hover:text-[#1f4b7a]">
              Beneficios
            </a>
            <a href="#como-funciona" className="transition hover:text-[#1f4b7a]">
              Cómo funciona
            </a>
            <a href="#modulos" className="transition hover:text-[#1f4b7a]">
              Módulos
            </a>
            <Link href="/demo" className="transition hover:text-[#1f4b7a]">Ver demo</Link>
            <a href="#contacto" className="transition hover:text-[#1f4b7a]">
              Contacto
            </a>
          </nav>

          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:gap-3">
            <Link
              href="/login"
              className="inline-flex rounded-xl px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:px-4 sm:text-sm"
              aria-label="Iniciar sesión de cliente"
            >
              <span className="sm:hidden">Ingresar</span>
              <span className="hidden sm:inline">Acceso a clientes</span>
            </Link>

            <Link
              href="/demo"
              className="rounded-xl bg-[#1f4b7a] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#173a60] sm:px-4 sm:text-sm"
            >
              Probar demo gratis
            </Link>
          </div>
        </div>
      </header>

      <section className="landing-hero relative isolate overflow-hidden text-white">
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:py-24">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-200/10 px-4 py-2 text-xs font-bold uppercase tracking-[.13em] text-cyan-200">
              <ShieldCheck className="h-4 w-4" /> Tecnología para comunidades mejor gestionadas
            </div>
            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.13] tracking-tight sm:text-5xl lg:text-[3.65rem]">
              Tu edificio merece una <span className="text-cyan-300">gestión más clara.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Organiza la administración de edificios y condominios desde una sola plataforma. Más visibilidad sobre cobranzas, residentes, incidencias y comunicaciones, sin depender de archivos dispersos.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/demo" className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-extrabold text-[#071a32] shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-300">
                Explorar demo sin registro <ArrowRight className="h-4 w-4"/>
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20">
                Acceso a clientes
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-cyan-300"/> Gestión por condominio</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-cyan-300"/> Accesos por roles</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-cyan-300"/> Información centralizada</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-cyan-300/10 blur-3xl" aria-hidden="true"/>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#102943] shadow-2xl shadow-black/40">
              <div className="relative h-44 sm:h-56">
                <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage:"linear-gradient(180deg,rgba(5,21,43,.05),rgba(5,21,43,.75)),url('https://unsplash.com/photos/TJsf1pMigZM/download?force=true&w=1800')"}} role="img" aria-label="Edificio residencial moderno"/>
                <div className="absolute bottom-5 left-6 right-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-200">Condomin-Pro</p><p className="mt-1 text-2xl font-extrabold">Tu operación, más clara.</p></div>
              </div>
              <div className="border-t border-white/10 bg-[#0c233e] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Vista de funcionalidades</p><p className="mt-1 text-lg font-bold">Control administrativo integral</p></div><Building2 className="h-8 w-8 text-cyan-300"/></div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-4"><WalletCards className="h-6 w-6 text-cyan-300"/><p className="mt-3 text-sm font-bold">Finanzas</p><p className="mt-1 text-xs text-slate-300">Recibos y pagos reportados</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-4"><Users className="h-6 w-6 text-cyan-300"/><p className="mt-3 text-sm font-bold">Residentes</p><p className="mt-1 text-xs text-slate-300">Unidades y propietarios</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-4"><ClipboardList className="h-6 w-6 text-cyan-300"/><p className="mt-3 text-sm font-bold">Operación</p><p className="mt-1 text-xs text-slate-300">Mantenimiento y gestión</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-4"><Mail className="h-6 w-6 text-cyan-300"/><p className="mt-3 text-sm font-bold">Comunicación</p><p className="mt-1 text-xs text-slate-300">Boletines y comunicados</p></div>
                </div>
                <p className="mt-4 text-[11px] text-slate-400">Vista ilustrativa de los módulos · sin datos simulados de clientes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="beneficios" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-wide text-[#1f4b7a]">
              Beneficios
            </p>

            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-950">
              Una plataforma pensada para administradoras, juntas directivas y
              propietarios
            </h2>

            <p className="mt-4 text-lg leading-8 text-slate-600">
              Reduce procesos manuales, mejora la comunicación y permite tener
              una visión clara de la operación del condominio.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <BenefitCard
              icon={WalletCards}
              title="Control financiero"
              description="Gestiona recibos, pagos reportados y su validación administrativa."
            />

            <BenefitCard
              icon={Users}
              title="Gestión de residentes"
              description="Administra propietarios, inquilinos, familiares autorizados y lotes."
            />

            <BenefitCard
              icon={LockKeyhole}
              title="Control de acceso"
              description="Control de visitantes y autorizaciones, previsto para próximas fases."
            />

            <BenefitCard
              icon={MessageSquareWarning}
              title="Incidencias y reclamos"
              description="Centraliza solicitudes, reclamos, mantenimiento y comunicación formal."
            />
          </div>
        </div>
      </section>


      <section id="enfoque" className="relative overflow-hidden bg-[#071d34] text-white">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" aria-hidden="true"/>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[.85fr_1.15fr] lg:py-24">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-cyan-300">Una nueva forma de administrar</p>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">Tecnología que aporta <span className="text-cyan-300">orden, transparencia y seguimiento.</span></h2>
            <p className="mt-6 leading-8 text-slate-300">La administración de una comunidad requiere decisiones oportunas y datos confiables. CondominPro reúne procesos cotidianos en un espacio digital para que el equipo administrador trabaje con mayor claridad.</p>
            <Link href="/demo" className="mt-8 inline-flex items-center gap-2 font-bold text-cyan-200 transition hover:text-white">Conoce la experiencia digital <ArrowRight className="h-4 w-4"/></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-[1.5rem] border border-white/10 bg-white/[.06] p-6 backdrop-blur-sm"><WalletCards className="h-8 w-8 text-cyan-300"/><h3 className="mt-5 text-lg font-bold">Mayor claridad financiera</h3><p className="mt-3 text-sm leading-7 text-slate-300">Recibos y pagos reportados reunidos para facilitar el seguimiento de cobranza.</p></article>
            <article className="rounded-[1.5rem] border border-white/10 bg-white/[.06] p-6 backdrop-blur-sm"><ClipboardList className="h-8 w-8 text-cyan-300"/><h3 className="mt-5 text-lg font-bold">Operaciones organizadas</h3><p className="mt-3 text-sm leading-7 text-slate-300">Incidencias y tareas administrativas en un entorno común de consulta.</p></article>
            <article className="rounded-[1.5rem] border border-white/10 bg-white/[.06] p-6 backdrop-blur-sm"><Users className="h-8 w-8 text-cyan-300"/><h3 className="mt-5 text-lg font-bold">Información conectada</h3><p className="mt-3 text-sm leading-7 text-slate-300">Residentes e inmuebles asociados a su respectiva comunidad.</p></article>
            <article className="rounded-[1.5rem] border border-white/10 bg-white/[.06] p-6 backdrop-blur-sm"><ShieldCheck className="h-8 w-8 text-cyan-300"/><h3 className="mt-5 text-lg font-bold">Accesos por función</h3><p className="mt-3 text-sm leading-7 text-slate-300">Roles de usuario para separar responsabilidades administrativas.</p></article>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="bg-[#f0f5f9]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#087c9e]">Cómo funciona</p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0b2446] sm:text-4xl">De la información dispersa a una operación más organizada.</h2>
            </div>
            <p className="max-w-2xl text-base leading-8 text-slate-600">Un flujo práctico para que administradoras y juntas directivas mantengan el control sin perder visibilidad de lo importante.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {number:'01',title:'Configura tu comunidad',detail:'Organiza condominios, unidades inmobiliarias y perfiles de acceso en un mismo lugar.'},
              {number:'02',title:'Centraliza la gestión',detail:'Registra información administrativa, cobranzas reportadas e incidencias de la operación.'},
              {number:'03',title:'Consulta y da seguimiento',detail:'Revisa estados y antecedentes para responder con mayor claridad a tu comunidad.'},
            ].map(step=><article key={step.number} className="rounded-[1.6rem] border border-slate-200 bg-white p-7 shadow-[0_15px_45px_-35px_rgba(11,36,70,.5)]"><span className="text-4xl font-black tracking-tight text-[#087c9e]">{step.number}</span><h3 className="mt-6 text-xl font-extrabold text-[#0b2446]">{step.title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{step.detail}</p></article>)}
          </div>
        </div>
      </section>

      <section id="modulos" className="mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-wide text-[#1f4b7a]">
            Módulos
          </p>

          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-950">
            Estructura modular para crecer por etapas
          </h2>

          <p className="mt-4 text-lg leading-8 text-slate-600">
            Activa los módulos según el tipo de condominio, asociación,
            residencial o conjunto habitacional que administres.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <ModuleCard
            icon={Building2}
            title="Condominios, lotes e inmuebles"
            description="Registro de condominios, unidades inmobiliarias, casas, lotes, estacionamientos y depósitos."
          />

          <ModuleCard
            icon={WalletCards}
            title="Finanzas y cobranzas"
            description="Recibos de mantenimiento, pagos reportados y conciliación de información."
          />

          <ModuleCard
            icon={CalendarCheck}
            title="Reservas de áreas comunes"
            description="Reservas de espacios compartidos, previstas para futuras fases."
          />

          <ModuleCard
            icon={LockKeyhole}
            title="Control de acceso"
            description="Visitantes, proveedores, delivery, seguridad, autorización por lote y registro de ingreso."
          />

          <ModuleCard
            icon={ClipboardList}
            title="Mantenimiento"
            description="Proveedores, equipos, cronogramas, cotizaciones y mantenimiento preventivo."
          />

          <ModuleCard
            icon={FileText}
            title="Documentos y comunicación"
            description="Comunicados, documentos, cartas, reportes, incidencias y atención administrativa."
          />
        </div>
      </section>


      <section id="para-quien" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
          <div className="max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#087c9e]">Pensado para quienes gestionan</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0b2446] sm:text-4xl">Una plataforma, distintos tipos de comunidad.</h2><p className="mt-4 leading-8 text-slate-600">La tecnología es más útil cuando se adapta al trabajo real de cada administración.</p></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-[#f5f8fb] p-7"><Building2 className="h-9 w-9 text-[#087c9e]"/><h3 className="mt-5 text-xl font-bold text-[#0b2446]">Edificios residenciales</h3><p className="mt-3 text-sm leading-7 text-slate-600">Organiza departamentos, propietarios, incidencias y cobros administrativos.</p></div>
            <div className="rounded-3xl border border-slate-200 bg-[#f5f8fb] p-7"><Users className="h-9 w-9 text-[#087c9e]"/><h3 className="mt-5 text-xl font-bold text-[#0b2446]">Condominios y asociaciones</h3><p className="mt-3 text-sm leading-7 text-slate-600">Centraliza unidades y comunicaciones para comunidades de distintos tamaños.</p></div>
            <div className="rounded-3xl border border-slate-200 bg-[#f5f8fb] p-7"><BarChart3 className="h-9 w-9 text-[#087c9e]"/><h3 className="mt-5 text-xl font-bold text-[#0b2446]">Empresas administradoras</h3><p className="mt-3 text-sm leading-7 text-slate-600">Consulta información por condominio y asigna funciones a tu equipo.</p></div>
          </div>
        </div>
      </section>
      <section className="bg-[#0b2446] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-12 lg:flex-row lg:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-300">Conoce CondominPro</p><h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Explora la plataforma antes de tomar una decisión.</h2><p className="mt-2 text-sm text-slate-300">Demo de funcionalidades sin registro y contacto directo para conocer la solución.</p></div>
          <div className="flex flex-wrap gap-3"><Link href="/demo" className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-[#071a32] transition hover:bg-cyan-300">Explorar la demo</Link><a href="#contacto" className="rounded-xl border border-white/30 px-5 py-3 font-bold text-white transition hover:bg-white/10">Solicitar información</a></div>
        </div>
      </section>

      <section aria-labelledby="soluciones-heading" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 id="soluciones-heading" className="text-3xl font-extrabold text-slate-950">Soluciones para cada comunidad</h2>
          <p className="mt-3 max-w-2xl text-slate-600">Conoce cómo organizar la gestión administrativa según el tipo de inmueble que administras.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <Link href="/software-administracion-condominios" className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-[#1f4b7a] hover:shadow-md">
              <h3 className="text-xl font-bold text-[#1f4b7a]">Software para administración de condominios</h3>
              <p className="mt-3 text-slate-600">Organiza residentes, inmuebles, recibos, incidencias y comunicación.</p>
              <span className="mt-5 inline-flex items-center gap-2 font-semibold text-[#1f4b7a]">Conocer la solución <ArrowRight className="h-4 w-4"/></span>
            </Link>
            <Link href="/gestion-edificios-residenciales" className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-[#1f4b7a] hover:shadow-md">
              <h3 className="text-xl font-bold text-[#1f4b7a]">Gestión de edificios residenciales</h3>
              <p className="mt-3 text-slate-600">Unidades, residentes, mantenimiento y seguimiento administrativo.</p>
              <span className="mt-5 inline-flex items-center gap-2 font-semibold text-[#1f4b7a]">Conocer la solución <ArrowRight className="h-4 w-4"/></span>
            </Link>
          </div>
        </div>
      </section>

      <section id="contacto" className="mx-auto max-w-7xl px-6 py-20">
        <div className="rounded-[2rem] bg-[#1f4b7a] p-8 text-white shadow-2xl shadow-slate-300/40 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[.18em] text-cyan-200">Conversemos sobre tu comunidad</p>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Dale a tu equipo una forma más clara de administrar.
              </h2>

              <p className="mt-4 max-w-2xl text-lg leading-8 text-white/80">
                Conoce cómo CondominPro puede ayudarte a centralizar información administrativa, organizar tareas y consultar cobranzas y comunicados desde la nube.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 text-slate-900">
              <h3 className="text-xl font-bold">Solicita información</h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Podemos configurar los módulos según la operación real de tu
                condominio.
              </p>

              <ProspectForm/>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-sm text-slate-500 md:flex-row">
          <p>© {new Date().getFullYear()} Diego Marcelo Palomino Quintanilla. Todos los derechos reservados.</p>
          <p>Plataforma de gestión y administración de condominios.</p>
        </div>
      </footer>
    </main>
  )
}

function VisualTag({
  icon: Icon,
  label,
}: {
  icon: React.ElementType
  label: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f4b7a]/10 text-[#1f4b7a]">
        <Icon className="h-5 w-5" />
      </div>

      <span className="text-sm font-bold text-slate-800">{label}</span>
    </div>
  )
}

function BenefitCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#f8fbfd] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1f4b7a]/10 text-[#1f4b7a]">
        <Icon className="h-6 w-6" />
      </div>

      <h3 className="text-lg font-bold text-slate-950">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  )
}

function ModuleCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#1f4b7a]/30 hover:shadow-md">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1f4b7a]/10 text-[#1f4b7a]">
        <Icon className="h-6 w-6" />
      </div>

      <h3 className="text-lg font-bold text-slate-950">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  )
}

function ContactRow({
  icon: Icon,
  label,
}: {
  icon: React.ElementType
  label: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f4b7a]/10 text-[#1f4b7a]">
        <Icon className="h-5 w-5" />
      </div>

      <span className="text-sm font-semibold text-slate-700">{label}</span>
    </div>
  )
}