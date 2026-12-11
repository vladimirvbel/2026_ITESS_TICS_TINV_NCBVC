import { motion } from 'framer-motion'
import { useRef } from 'react'

/** Tarjeta de vidrio con foco de luz que sigue al cursor. */
export default function Card({ children, className = '', delay = 0, ...rest }) {
  const ref = useRef(null)
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`glass spotlight p-5 ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
