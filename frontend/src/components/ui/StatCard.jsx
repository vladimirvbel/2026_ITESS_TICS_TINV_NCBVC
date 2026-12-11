import Card from './Card'
import AnimatedNumber from './AnimatedNumber'
import Sparkline from './Sparkline'

export default function StatCard({ label, value, decimals = 2, suffix = '', hint, accent = 'text-violet-300', delay = 0, spark, sparkColor }) {
  return (
    <Card delay={delay} whileHover={{ y: -4 }}>
      <p className='text-xs font-medium uppercase tracking-widest text-slate-400'>{label}</p>
      <p className={`mt-2 font-mono text-3xl font-semibold ${accent}`}>
        <AnimatedNumber value={value} decimals={decimals} suffix={suffix} />
      </p>
      {hint && <p className='mt-1 text-xs text-slate-500'>{hint}</p>}
      <Sparkline values={spark} color={sparkColor} />
    </Card>
  )
}
