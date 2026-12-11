import { motion } from 'framer-motion'

/** Mini linea que se dibuja sola. */
export default function Sparkline({ values, color = '#22D3EE' }) {
  if (!values || values.length < 2) return null
  const w = 120
  const h = 36
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const d = values
    .map((v, i) => `${i ? 'L' : 'M'}${((i * w) / (values.length - 1)).toFixed(1)},${(h - 4 - ((v - min) / range) * (h - 8)).toFixed(1)}`)
    .join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio='none' className='mt-3 h-9 w-full'>
      <motion.path
        d={d}
        fill='none'
        stroke={color}
        strokeWidth='2'
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  )
}
