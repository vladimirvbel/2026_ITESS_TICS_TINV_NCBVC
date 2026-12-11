import { motion } from 'framer-motion'

/** Anillo de progreso animado (value / max). */
export default function RingGauge({ value = 0, max = 1, size = 132, color = '#10B981', children }) {
  const r = size / 2 - 10
  const c = 2 * Math.PI * r
  const pct = Math.min(Math.max((value ?? 0) / max, 0), 1)
  return (
    <div className='relative shrink-0' style={{ width: size, height: size }}>
      <svg width={size} height={size} className='-rotate-90'>
        <circle cx={size / 2} cy={size / 2} r={r} fill='none' stroke='rgba(255,255,255,0.08)' strokeWidth='8' />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill='none'
          stroke={color}
          strokeWidth='8'
          strokeLinecap='round'
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className='absolute inset-0 grid place-items-center'>{children}</div>
    </div>
  )
}
