import { BarChart3 } from 'lucide-react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import HistogramChart from '../charts/HistogramChart'
import NormalCurveChart from '../charts/NormalCurveChart'
import { PALETTE, fmt } from '../../utils/formatters'

function describe(f) {
  const sesgo = f.media - f.mediana
  const forma = Math.abs(sesgo) < 0.05 ? 'practicamente simetrica' : sesgo > 0 ? 'ligeramente sesgada a la derecha' : 'ligeramente sesgada a la izquierda'
  const disp = f.coeficienteVariacion < 15 ? 'baja' : f.coeficienteVariacion < 30 ? 'moderada' : 'alta'
  return `La felicidad se concentra alrededor de ${fmt(f.media)} (mediana ${fmt(f.mediana)}), con una distribucion ${forma}. La dispersion es ${disp} (CV = ${fmt(f.coeficienteVariacion, 1)}%) y el 50% central de los alumnos esta entre ${fmt(f.q1)} y ${fmt(f.q3)}.`
}

export default function DistributionSection({ data }) {
  return (
    <section>
      <SectionHeader icon={BarChart3} title='Distribucion de la felicidad' subtitle='Histograma y campana de Gauss del grupo completo' />
      <div className='grid gap-4 lg:grid-cols-2'>
        <Card><HistogramChart histograma={data.histogramaFelicidad} /></Card>
        <Card><NormalCurveChart series={[{ name: 'Grupo completo', curva: data.curvaDistribucion, color: PALETTE.indigo }]} /></Card>
      </div>
      <Card className='mt-4'><p className='text-sm leading-relaxed text-slate-300'>{describe(data.felicidad)}</p></Card>
    </section>
  )
}
