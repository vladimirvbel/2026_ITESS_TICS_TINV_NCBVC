import { motion } from 'framer-motion'

export default function Card({ children, className = '', delay = 0, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={`rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-xl backdrop-blur ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
