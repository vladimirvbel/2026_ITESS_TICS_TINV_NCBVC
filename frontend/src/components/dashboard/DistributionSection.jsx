import { BarChart3, RotateCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import HistogramChart from '../charts/HistogramChart'
import NormalCurveChart from '../charts/NormalCurveChart'
import { PALETTE, fmt } from '../../utils/formatters'

function describe(f) {
  const sesgo = f.media - f.mediana
  const forma = Math.abs(sesgo) < 0.05 ? 'prácticamente simétrica' : sesgo > 0 ? 'ligeramente sesgada a la derecha' : 'ligeramente sesgada a la izquierda'
  const disp = f.coeficienteVariacion < 15 ? 'baja' : f.coeficienteVariacion < 30 ? 'moderada' : 'alta'
  return `La felicidad se concentra alrededor de ${fmt(f.media)} (mediana ${fmt(f.mediana)}), con una distribución ${forma}. La dispersión es ${disp} (CV = ${fmt(f.coeficienteVariacion, 1)}%) y el 50% central de los alumnos está entre ${fmt(f.q1)} y ${fmt(f.q3)}.`
}

const AUTO_REPLAY_MS = 16000

export default function DistributionSection({ data }) {
  const [replay, setReplay] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setReplay((n) => n + 1), AUTO_REPLAY_MS)
    return () => clearInterval(id)
  }, [])

  const points = useMemo(() => (data.registros ?? []).map((r) => ({ x: r.totalFelicidad, label: r.nombre })), [data])
  const series = useMemo(() => [{ name: 'Grupo completo', curva: data.curvaDistribucion, color: PALETTE.violet }], [data])
  const stats = useMemo(() => ({ media: data.felicidad.media, de: data.felicidad.desviacionEstandar }), [data])

  return (
    <section>
      <SectionHeader
        icon={BarChart3}
        title='Distribución de la felicidad'
        subtitle='Cada punto es un alumno real; la banda marca ±1 DE'
        action={
          <button type='button' onClick={() => setReplay((n) => n + 1)} className='flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10'>
            <RotateCw size={15} /> Reproducir
          </button>
        }
      />
      <div className='grid gap-4 lg:grid-cols-2'>
        <Card><HistogramChart histograma={data.histogramaFelicidad} replayKey={replay} /></Card>
        <Card><NormalCurveChart key={replay} series={series} points={points} stats={stats} /></Card>
      </div>
      <Card className='mt-4'><p className='text-sm leading-relaxed text-slate-300'>{describe(data.felicidad)}</p></Card>
    </section>
  )
}
