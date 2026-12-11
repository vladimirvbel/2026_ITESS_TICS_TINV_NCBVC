import Card from './Card'
import AnimatedNumber from './AnimatedNumber'

export default function StatCard({ label, value, decimals = 2, suffix = '', hint, accent = 'text-indigo-300', delay = 0 }) {
  return (
    <Card delay={delay} className='transition hover:-translate-y-1 hover:border-indigo-400/40'>
      <p className='text-xs uppercase tracking-wider text-slate-400'>{label}</p>
      <p className={`mt-2 text-3xl font-semibold ${accent}`}>
        <AnimatedNumber value={value} decimals={decimals} suffix={suffix} />
      </p>
      {hint && <p className='mt-1 text-xs text-slate-500'>{hint}</p>}
    </Card>
  )
}
