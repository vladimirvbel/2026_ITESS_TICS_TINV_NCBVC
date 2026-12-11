import { AnimatePresence, motion } from 'framer-motion'
import { Users } from 'lucide-react'
import { useState } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import NormalCurveChart from '../charts/NormalCurveChart'
import BoxPlotChart from '../charts/BoxPlotChart'
import { GROUP_COLORS, fmt, pValueLabel } from '../../utils/formatters'

const TABS = [
  { id: 'trabajo', label: 'Trabajo', key: 'porTrabajo' },
  { id: 'beca', label: 'Beca', key: 'porBeca' },
  { id: 'genero', label: 'Genero', key: 'porGenero' },
]

function HypothesisCard({ t }) {
  const sig = t.estadisticamenteSignificativo
  return (
    <Card className={sig ? 'border-emerald-400/40' : 'border-white/10'}>
      <div className='flex items-center justify-between'>
        <h4 className='font-medium text-white'>{t.comparativa}</h4>
        <span className={`rounded-full px-3 py-1 text-xs ${sig ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-500/20 text-slate-300'}`}>{sig ? 'Significativo' : 'No significativo'}</span>
      </div>
      <dl className='mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4'>
        {[['t Welch', fmt(t.estadisticoT)], ['gl', fmt(t.gradosLibertad, 1)], ['p', pValueLabel(t.pValor)], ['d Cohen', `${fmt(t.dCohen)} (${t.tamanoEfecto})`]].map(([k, v]) => (
          <div key={k}><dt className='text-xs text-slate-400'>{k}</dt><dd className='font-mono text-slate-100'>{v}</dd></div>
        ))}
      </dl>
      <p className='mt-3 text-sm text-slate-300'>{t.conclusion}</p>
    </Card>
  )
}

export default function GroupsSection({ data }) {
  const [tab, setTab] = useState('trabajo')
  const current = TABS.find((t) => t.id === tab)
  const grupos = data[current.key] ?? []
  const labels = grupos.map((g) => g.etiqueta)
  const tests = (data.pruebasHipotesis ?? []).filter((t) => labels.includes(t.grupoA) && labels.includes(t.grupoB))
  const series = grupos.map((g, i) => ({ name: g.etiqueta, curva: g.curvaDistribucion, color: GROUP_COLORS[i % GROUP_COLORS.length] }))

  return (
    <section>
      <SectionHeader icon={Users} title='Comparacion entre grupos' subtitle='Curvas, boxplots y pruebas t de Welch' />
      <div className='mb-4 flex gap-2'>
        {TABS.map((t) => (
          <button key={t.id} type='button' onClick={() => setTab(t.id)} className='relative rounded-full px-4 py-1.5 text-sm text-slate-200'>
            {tab === t.id && <motion.span layoutId='group-tab' className='absolute inset-0 rounded-full bg-indigo-500/40' />}
            <span className='relative'>{t.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode='wait'>
        <motion.div key={tab} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
          <div className='grid gap-4 lg:grid-cols-2'>
            <Card><NormalCurveChart series={series} /></Card>
            <Card><BoxPlotChart grupos={grupos} /></Card>
          </div>
          <div className='mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {grupos.map((g, i) => (
              <Card key={g.etiqueta} delay={i * 0.05}>
                <p className='font-medium' style={{ color: GROUP_COLORS[i % GROUP_COLORS.length] }}>{g.etiqueta} <span className='text-xs text-slate-400'>n = {g.cantidad}</span></p>
                <p className='mt-2 text-sm text-slate-300'>Media {fmt(g.mediaFelicidad)} · DE {fmt(g.desviacionEstandar)} · CV {fmt(g.cvFelicidad, 1)}%</p>
                <p className='text-sm text-slate-400'>Mediana {fmt(g.medianaFelicidad)} · Rango {fmt(g.minFelicidad)} - {fmt(g.maxFelicidad)}</p>
              </Card>
            ))}
          </div>
          <div className='mt-4 grid gap-4'>{tests.map((t) => <HypothesisCard key={t.comparativa} t={t} />)}</div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
