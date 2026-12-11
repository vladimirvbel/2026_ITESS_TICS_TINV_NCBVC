import { motion } from 'framer-motion'

export default function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className='mb-5 flex items-center gap-3'>
      {Icon && (
        <span className='rounded-xl bg-indigo-500/15 p-2 text-indigo-300'>
          <Icon size={22} />
        </span>
      )}
      <div>
        <h2 className='text-xl font-semibold text-white'>{title}</h2>
        {subtitle && <p className='text-sm text-slate-400'>{subtitle}</p>}
      </div>
    </motion.div>
  )
}
