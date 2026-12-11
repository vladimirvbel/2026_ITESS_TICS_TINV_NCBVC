import { Activity, ShieldCheck } from 'lucide-react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import StatCard from '../ui/StatCard'
import AnimatedNumber from '../ui/AnimatedNumber'
import { fmt } from '../../utils/formatters'

const ROWS = [
  ['Media', 'media'], ['Mediana', 'mediana'], ['DE', 'desviacionEstandar'],
  ['CV %', 'coeficienteVariacion'], ['IQR', 'rangoIntercuartil'], ['Min', 'min'], ['Max', 'max'],
]

function VariableSummary({ title, stats, delay }) {
  return (
    <Card delay={delay}>
      <div className='mb-3 flex items-baseline justify-between'>
        <h3 className='font-medium text-white'>{title}</h3>
        <span className='text-xs text-slate-400'>n = {stats?.cantidad ?? 0}</span>
      </div>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-1 text-sm'>
        {ROWS.map(([label, key]) => (
          <div key={key} className='flex justify-between border-b border-white/5 py-1'>
            <dt className='text-slate-400'>{label}</dt>
            <dd className='font-mono text-slate-100'>{fmt(stats?.[key])}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

export default function KpiSection({ data }) {
  const { felicidad, edad, promedioNotas, confiabilidad, resumenProtocolo, totalRegistros } = data
  return (
    <section>
      <SectionHeader icon={Activity} title='Indicadores principales' subtitle='Resumen estadistico del grupo' />
      <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        <StatCard label='Registros' value={totalRegistros} decimals={0} delay={0} />
        <StatCard label='Felicidad media' value={felicidad.media} accent='text-emerald-300' delay={0.05} />
        <StatCard label='Mediana' value={felicidad.mediana} accent='text-sky-300' delay={0.1} />
        <StatCard label='Coef. variacion' value={felicidad.coeficienteVariacion} suffix='%' accent='text-amber-300' delay={0.15} />
      </div>
      <div className='mt-4 grid gap-4 lg:grid-cols-3'>
        <VariableSummary title='Felicidad' stats={felicidad} delay={0} />
        <VariableSummary title='Edad' stats={edad} delay={0.08} />
        <VariableSummary title='Promedio de notas' stats={promedioNotas} delay={0.16} />
      </div>
      <Card className='mt-4 border-emerald-400/20'>
        <div className='flex flex-wrap items-center gap-5'>
          <ShieldCheck className='text-emerald-300' size={36} />
          <div>
            <p className='text-xs uppercase tracking-wider text-slate-400'>Alfa de Cronbach</p>
            <p className='text-3xl font-semibold text-emerald-300'><AnimatedNumber value={confiabilidad?.alfaCronbach} decimals={4} /></p>
            <p className='text-sm text-slate-300'>{confiabilidad?.interpretacion} · {confiabilidad?.numItems} items · {confiabilidad?.registrosCompletos} registros completos</p>
          </div>
          <p className='min-w-64 flex-1 text-sm leading-relaxed text-slate-300'>{resumenProtocolo?.conclusionGrupo}</p>
        </div>
      </Card>
    </section>
  )
}
