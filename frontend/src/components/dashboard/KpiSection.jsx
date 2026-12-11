import { Activity } from 'lucide-react'
import { useMemo } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import StatCard from '../ui/StatCard'
import AnimatedNumber from '../ui/AnimatedNumber'
import RingGauge from '../ui/RingGauge'
import { fmt } from '../../utils/formatters'

const ROWS = [
  ['Media', 'media'], ['Mediana', 'mediana'], ['DE', 'desviacionEstandar'],
  ['CV %', 'coeficienteVariacion'], ['IQR', 'rangoIntercuartil'], ['Min', 'min'], ['Max', 'max'],
]

/** Media acumulada: muestra como el promedio se estabiliza al sumar alumnos. */
function runningMean(values) {
  let sum = 0
  return values.map((v, i) => (sum += v) / (i + 1))
}

function VariableSummary({ title, stats, delay }) {
  return (
    <Card delay={delay}>
      <div className='mb-3 flex items-baseline justify-between'>
        <h3 className='font-medium text-white'>{title}</h3>
        <span className='rounded-md bg-white/5 px-2 py-0.5 font-mono text-xs text-slate-400'>n = {stats?.cantidad ?? 0}</span>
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
  const spark = useMemo(() => {
    const regs = data.registros ?? []
    const pick = (k) => runningMean(regs.map((r) => r[k]).filter((v) => v !== null && v !== undefined))
    return { fel: pick('totalFelicidad'), edad: pick('edad'), notas: pick('promedioNotas') }
  }, [data])

  return (
    <section>
      <SectionHeader icon={Activity} title='Indicadores principales' subtitle='Resumen estadístico del grupo' />
      <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        <StatCard label='Registros' value={totalRegistros} decimals={0} delay={0} accent='text-white' />
        <StatCard label='Felicidad media' value={felicidad.media} accent='text-emerald-300' delay={0.06} spark={spark.fel} sparkColor='#10B981' hint='media acumulada' />
        <StatCard label='Edad media' value={edad?.media} accent='text-cyan-300' delay={0.12} spark={spark.edad} sparkColor='#22D3EE' hint='media acumulada' />
        <StatCard label='Promedio notas' value={promedioNotas?.media} accent='text-violet-300' delay={0.18} spark={spark.notas} sparkColor='#8B5CF6' hint='media acumulada' />
      </div>

      <Card className='mt-4'>
        <div className='flex flex-wrap items-center gap-6'>
          <RingGauge value={confiabilidad?.alfaCronbach} max={1}>
            <div className='text-center'>
              <p className='font-mono text-2xl font-semibold text-emerald-300'><AnimatedNumber value={confiabilidad?.alfaCronbach} decimals={3} /></p>
              <p className='text-[10px] uppercase tracking-widest text-slate-400'>alfa</p>
            </div>
          </RingGauge>
          <div className='min-w-56 flex-1'>
            <p className='text-xs font-medium uppercase tracking-widest text-slate-400'>Confiabilidad del instrumento</p>
            <p className='mt-1 text-lg font-medium text-white'>{confiabilidad?.interpretacion}</p>
            <p className='text-sm text-slate-400'>{confiabilidad?.numItems} items · {confiabilidad?.registrosCompletos} registros completos</p>
          </div>
          <p className='min-w-64 flex-[2] text-sm leading-relaxed text-slate-300'>{resumenProtocolo?.conclusionGrupo}</p>
        </div>
      </Card>

      <div className='mt-4 grid gap-4 lg:grid-cols-3'>
        <VariableSummary title='Felicidad' stats={felicidad} delay={0} />
        <VariableSummary title='Edad' stats={edad} delay={0.08} />
        <VariableSummary title='Promedio de notas' stats={promedioNotas} delay={0.16} />
      </div>
    </section>
  )
}
