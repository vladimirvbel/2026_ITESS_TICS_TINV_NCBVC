import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useAnalisis } from './hooks/useAnalisis'
import FileDropzone from './components/upload/FileDropzone'
import KpiSection from './components/dashboard/KpiSection'
import DistributionSection from './components/dashboard/DistributionSection'
import GroupsSection from './components/dashboard/GroupsSection'
import CorrelationSection from './components/dashboard/CorrelationSection'
import ItemsSection from './components/dashboard/ItemsSection'
import StudentSection from './components/dashboard/StudentSection'

const SECTIONS = [KpiSection, DistributionSection, GroupsSection, CorrelationSection, ItemsSection, StudentSection]

export default function App() {
  const { status, data, error, progress, analizar, reset } = useAnalisis()

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100'>
      <header className='mx-auto flex max-w-6xl items-center justify-between px-6 py-6'>
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className='text-2xl font-bold'>
          Dashboard de <span className='text-indigo-300'>Felicidad Estudiantil</span>
        </motion.h1>
        {status === 'success' && (
          <button type='button' onClick={reset} className='flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20'>
            <RotateCcw size={16} /> Nuevo archivo
          </button>
        )}
      </header>

      <main className='mx-auto max-w-6xl space-y-12 px-6 pb-20'>
        <AnimatePresence mode='wait'>
          {status !== 'success' ? (
            <motion.div key='upload' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} className='pt-10'>
              <FileDropzone onFile={analizar} loading={status === 'loading'} progress={progress} error={error} />
            </motion.div>
          ) : (
            <motion.div key='dash' initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='space-y-12'>
              {SECTIONS.map((Section) => <Section key={Section.name} data={data} />)}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
