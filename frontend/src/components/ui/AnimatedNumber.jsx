import { animate } from 'framer-motion'
import { useEffect, useState } from 'react'
import { fmt } from '../../utils/formatters'

export default function AnimatedNumber({ value, decimals = 2, suffix = '' }) {
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    if (value === null || value === undefined) return undefined
    const controls = animate(0, Number(value), { duration: 1.1, ease: 'easeOut', onUpdate: setCurrent })
    return () => controls.stop()
  }, [value])
  if (value === null || value === undefined) return <span>—</span>
  return <span>{fmt(current, decimals)}{suffix}</span>
}
