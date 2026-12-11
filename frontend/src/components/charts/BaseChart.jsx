import ReactECharts from 'echarts-for-react'
import { Download } from 'lucide-react'
import { useRef } from 'react'

const BASE = {
  backgroundColor: 'transparent',
  color: ['#8B5CF6', '#22D3EE', '#10B981', '#F59E0B', '#EF4444'],
  textStyle: { color: '#94A3B8', fontFamily: 'Inter, system-ui, sans-serif' },
  animationDuration: 1000,
  animationEasing: 'cubicOut',
  tooltip: {
    backgroundColor: 'rgba(20,23,36,0.85)',
    borderColor: 'rgba(255,255,255,0.1)',
    textStyle: { color: '#F8FAFC' },
    extraCssText: 'backdrop-filter: blur(10px); border-radius: 12px;',
  },
}

/** Gráfica base: aplica el tema y ofrece la descarga en PNG (se genera en el navegador). */
export default function BaseChart({ option, height = 340, fileName = 'grafica' }) {
  const ref = useRef(null)

  const download = () => {
    const chart = ref.current?.getEchartsInstance()
    if (!chart) return
    const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#090A0F' })
    const a = document.createElement('a')
    a.href = url
    a.download = `${fileName}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`
    a.click()
  }

  return (
    <div className='group relative'>
      <button
        type='button'
        onClick={download}
        title='Descargar PNG'
        aria-label='Descargar gráfica como PNG'
        className='absolute right-1 top-0 z-10 grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-slate-300 opacity-0 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/15 hover:text-white focus-visible:opacity-100 group-hover:opacity-100'
      >
        <Download size={15} />
      </button>
      <ReactECharts ref={ref} option={{ ...BASE, ...option }} style={{ height }} notMerge lazyUpdate />
    </div>
  )
}
