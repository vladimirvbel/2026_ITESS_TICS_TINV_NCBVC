import { useMemo } from 'react'
import BaseChart from './BaseChart'
import { GROUP_COLORS } from '../../utils/formatters'

export default function BoxPlotChart({ grupos = [], height = 260 }) {
  const option = useMemo(() => ({
    tooltip: { trigger: 'item' },
    grid: { left: 90, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#1e293b' } } },
    yAxis: { type: 'category', data: grupos.map((g) => g.etiqueta) },
    series: [{
      type: 'boxplot',
      data: grupos.map((g, i) => ({
        value: [g.minFelicidad, g.q1Felicidad, g.medianaFelicidad, g.q3Felicidad, g.maxFelicidad],
        itemStyle: { color: GROUP_COLORS[i % GROUP_COLORS.length] + '33', borderColor: GROUP_COLORS[i % GROUP_COLORS.length], borderWidth: 2 },
      })),
    }],
  }), [grupos])
  return <BaseChart option={option} height={height} />
}
