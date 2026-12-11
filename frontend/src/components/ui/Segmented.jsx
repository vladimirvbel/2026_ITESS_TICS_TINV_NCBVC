import { motion } from 'framer-motion'

/** Control segmentado con indicador deslizante (reemplaza botones tipo pildora). */
export default function Segmented({ options, value, onChange, id = 'seg' }) {
  return (
    <div className='inline-flex rounded-xl bg-white/5 p-1 ring-1 ring-white/10 backdrop-blur'>
      {options.map((o) => (
        <button
          key={o.id}
          type='button'
          onClick={() => onChange(o.id)}
          className={`relative rounded-lg px-4 py-1.5 text-sm transition-colors ${value === o.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
        >
          {value === o.id && (
            <motion.span
              layoutId={id}
              className='absolute inset-0 rounded-lg bg-gradient-to-br from-violet-500/50 to-cyan-500/30 ring-1 ring-white/15'
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
          )}
          <span className='relative'>{o.label}</span>
        </button>
      ))}
    </div>
  )
}
