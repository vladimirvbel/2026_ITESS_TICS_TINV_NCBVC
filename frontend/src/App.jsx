import { AnimatePresence, motion } from 'framer-motion'
import { Activity, BarChart3, ListOrdered, RotateCcw, TrendingUp, UserSearch, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAnalisis } from './hooks/useAnalisis'
import FileDropzone from './components/upload/FileDropzone'
import KpiSection from './components/dashboard/KpiSection'
import DistributionSection from './components/dashboard/DistributionSection'
import GroupsSection from './components/dashboard/GroupsSection'
import CorrelationSection from './components/dashboard/CorrelationSection'
import ItemsSection from './components/dashboard/ItemsSection'
import StudentSection from './components/dashboard/StudentSection'

const SECTIONS = [
  { id: 'kpis', label: 'Indicadores', icon: Activity, Component: KpiSection },
  { id: 'distribucion', label: 'Distribución', icon: BarChart3, Component: DistributionSection },
  { id: 'grupos', label: 'Grupos', icon: Users, Component: GroupsSection },
  { id: 'correlaciones', label: 'Correlaciones', icon: TrendingUp, Component: CorrelationSection },
  { id: 'items', label: 'Ítems', icon: ListOrdered, Component: ItemsSection },
  { id: 'alumno', label: 'Yo vs. grupo', icon: UserSearch, Component: StudentSection },
]

function SideNav({ active, onSelect }) {
  return (
    <nav className='fixed left-5 top-1/2 z-20 hidden -translate-y-1/2 lg:block'>
      <div className='glass flex flex-col gap-1 p-2'>
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} onClick={() => onSelect(id)} aria-label={label} className={`group relative grid h-11 w-11 place-items-center rounded-xl transition-colors ${active === id ? 'text-white' : 'text-slate-400 hover:text-white'}`}>
            {active === id && (
              <motion.span layoutId='nav-pill' className='absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500/50 to-cyan-500/30 ring-1 ring-white/15' transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
            )}
            <Icon size={18} className='relative' />
            <span className='pointer-events-none absolute left-14 whitespace-nowrap rounded-lg bg-[#141724] px-2.5 py-1 text-xs text-slate-200 opacity-0 ring-1 ring-white/10 transition group-hover:opacity-100'>{label}</span>
          </a>
        ))}
      </div>
    </nav>
  )
}

export default function App() {
  const { status, data, error, progress, analizar, reset } = useAnalisis()
  const [active, setActive] = useState(SECTIONS[0].id)

  // Seccion activa segun el scroll: la ultima cuyo borde superior ya paso la linea de lectura.
  useEffect(() => {
    if (status !== 'success') return undefined
    const onScroll = () => {
      const line = window.innerHeight * 0.35
      let current = SECTIONS[0].id
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= line) current = s.id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = SECTIONS[SECTIONS.length - 1].id
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [status])

  return (
    <div className='aurora min-h-screen text-slate-100'>
      {status === 'success' && <SideNav active={active} onSelect={setActive} />}
      <header className='mx-auto flex max-w-6xl items-center justify-between px-6 py-8 lg:pl-24'>
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className='text-2xl font-bold tracking-tight'>
          Felicidad <span className='text-gradient'>Estudiantil</span>
        </motion.h1>
        {status === 'success' && (
          <button type='button' onClick={reset} className='flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10'>
            <RotateCcw size={15} /> Nuevo archivo
          </button>
        )}
      </header>

      <main className='mx-auto max-w-6xl px-6 pb-24 lg:pl-24'>
        <AnimatePresence mode='wait'>
          {status !== 'success' ? (
            <motion.div key='upload' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20, filter: 'blur(8px)' }} className='pt-10'>
              <FileDropzone onFile={analizar} loading={status === 'loading'} progress={progress} error={error} />
            </motion.div>
          ) : (
            <motion.div key='dash' initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} className='space-y-16'>
              {SECTIONS.map(({ id, Component }) => (
                <div key={id} id={id} className='scroll-mt-8'><Component data={data} /></div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
