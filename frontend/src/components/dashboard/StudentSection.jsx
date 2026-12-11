import { AnimatePresence, motion } from 'framer-motion'
import { UserSearch } from 'lucide-react'
import { useMemo, useState } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import StatCard from '../ui/StatCard'
import NormalCurveChart from '../charts/NormalCurveChart'
import { PALETTE } from '../../utils/formatters'
import { buildPersonalConclusion } from '../../utils/narrative'

export default function StudentSection({ data }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return (data.registros ?? [])
      .filter((r) => `${r.nombre ?? ''} ${r.numeroControl ?? ''}`.toLowerCase().includes(q))
      .slice(0, 6)
  }, [data, query])

  const markers = selected
    ? [{ x: selected.totalFelicidad, label: selected.nombre ?? 'Yo', color: PALETTE.rose }]
    : []

  return (
    <section>
      <SectionHeader icon={UserSearch} title='Mi posición en el grupo' subtitle='Busca un alumno por nombre o número de control' />
      <div className='relative max-w-md'>
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(null) }}
          placeholder='Buscar alumno...'
          className='w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-white outline-none focus:border-violet-400'
        />
        <AnimatePresence>
          {matches.length > 0 && !selected && (
            <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className='absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-xl'>
              {matches.map((r) => (
                <li key={`${r.numeroControl}-${r.nombre}`}>
                  <button type='button' onClick={() => { setSelected(r); setQuery(r.nombre ?? String(r.numeroControl)) }} className='w-full px-4 py-2 text-left text-sm text-slate-200 hover:bg-violet-500/20'>
                    {r.nombre} <span className='text-slate-500'>· {r.numeroControl}</span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode='wait'>
        {selected && (
          <motion.div key={selected.numeroControl ?? selected.nombre} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className='mt-5'>
            <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
              <StatCard label='Mi felicidad' value={selected.totalFelicidad} accent='text-red-300' hint={selected.clasificacion} />
              <StatCard label='Puntaje Z' value={selected.puntajeZ} accent='text-cyan-300' />
              <StatCard label='Percentil' value={selected.percentil} decimals={1} accent='text-emerald-300' />
              <StatCard label='Percentil (mi grupo laboral)' value={selected.percentilGrupoTrabajo} decimals={1} accent='text-amber-300' />
            </div>
            <Card className='mt-4'>
              <NormalCurveChart series={[{ name: 'Grupo completo', curva: data.curvaDistribucion, color: PALETTE.indigo }]} markers={markers} points={(data.registros ?? []).map((r) => ({ x: r.totalFelicidad, label: r.nombre }))} stats={{ media: data.felicidad.media, de: data.felicidad.desviacionEstandar }} />
            </Card>
            <Card className='mt-4'>
              <p className='text-sm leading-relaxed text-slate-300'>{buildPersonalConclusion(data, selected)}</p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
