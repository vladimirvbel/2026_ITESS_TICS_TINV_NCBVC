import { TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import ScatterTrendChart from '../charts/ScatterTrendChart'
import { fmt } from '../../utils/formatters'

const PAIRS = [
  { match: /edad/i, label: 'Edad', pick: (r) => [r.edad, r.totalFelicidad] },
  { match: /(nota|promedio)/i, label: 'Promedio de notas', pick: (r) => [r.promedioNotas, r.totalFelicidad] },
]

export default function CorrelationSection({ data }) {
  const items = useMemo(
    () =>
      (data.correlaciones ?? []).map((c) => {
        const pair = PAIRS.find((p) => p.match.test(c.variable)) ?? PAIRS[0]
        const points = (data.registros ?? [])
          .map(pair.pick)
          .filter(([x, y]) => x !== null && x !== undefined && y !== null && y !== undefined)
        return { c, pair, points }
      }),
    [data],
  )

  return (
    <section>
      <SectionHeader icon={TrendingUp} title='Correlaciones y regresion lineal' subtitle='Dispersion con linea de tendencia' />
      <div className='grid gap-4 lg:grid-cols-2'>
        {items.map(({ c, pair, points }) => (
          <Card key={c.variable}>
            <h3 className='mb-2 font-medium text-white'>{c.variable}</h3>
            {points.length > 1 ? (
              <ScatterTrendChart points={points} pendiente={c.pendiente} intercepto={c.intercepto} xName={pair.label} />
            ) : (
              <p className='py-10 text-center text-sm text-slate-400'>Datos insuficientes para graficar</p>
            )}
            <dl className='mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4'>
              {[['Covarianza', c.covarianza], ['r de Pearson', c.pearsonR], ['R²', c.rCuadrado], ['Pendiente', c.pendiente]].map(([k, v]) => (
                <div key={k}><dt className='text-xs text-slate-400'>{k}</dt><dd className='font-mono text-slate-100'>{fmt(v, 3)}</dd></div>
              ))}
            </dl>
            <p className='mt-3 text-sm text-slate-300'>{c.interpretacion}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}
