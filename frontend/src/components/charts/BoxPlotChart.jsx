import { useMemo } from 'react'
import BaseChart from './BaseChart'
import { GROUP_COLORS } from '../../utils/formatters'

/** Cajas con brillo que se despliegan una a una. */
export default function BoxPlotChart({ grupos = [], height = 260 }) {
  const option = useMemo(() => ({
    tooltip: { trigger: 'item' },
    grid: { left: 90, right: 24, top: 10, bottom: 30 },
    xAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
    yAxis: { type: 'category', data: grupos.map((g) => g.etiqueta), axisLine: { show: false }, axisTick: { show: false } },
    series: [{
      type: 'boxplot',
      animationDuration: 1400,
      animationEasing: 'elasticOut',
      animationDelay: (i) => i * 220,
      emphasis: { itemStyle: { shadowBlur: 24 } },
      data: grupos.map((g, i) => {
        const c = GROUP_COLORS[i % GROUP_COLORS.length]
        return {
          value: [g.minFelicidad, g.q1Felicidad, g.medianaFelicidad, g.q3Felicidad, g.maxFelicidad],
          itemStyle: { color: `${c}40`, borderColor: c, borderWidth: 2, shadowBlur: 14, shadowColor: c },
        }
      }),
    }],
  }), [grupos])
  return <BaseChart option={option} height={height} />
}
