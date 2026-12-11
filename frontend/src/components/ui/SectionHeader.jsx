import { motion } from 'framer-motion'

export default function SectionHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className='mb-6 flex flex-wrap items-center justify-between gap-3'>
      <div className='flex items-center gap-3'>
        {Icon && (
          <span className='grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500/30 to-cyan-500/20 text-cyan-300 ring-1 ring-white/10'>
            <Icon size={20} />
          </span>
        )}
        <div>
          <h2 className='text-xl font-semibold tracking-tight text-white'>{title}</h2>
          {subtitle && <p className='text-sm text-slate-400'>{subtitle}</p>}
        </div>
      </div>
      {action}
    </motion.div>
  )
}
