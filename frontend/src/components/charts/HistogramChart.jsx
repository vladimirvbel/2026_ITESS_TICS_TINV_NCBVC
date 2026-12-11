import { useMemo } from 'react'
import BaseChart from './BaseChart'
import { PALETTE } from '../../utils/formatters'

export default function HistogramChart({ histograma = [], height = 340 }) {
  const option = useMemo(() => ({
    tooltip: { trigger: 'axis' },
    legend: { top: 0, textStyle: { color: '#cbd5e1' } },
    grid: { left: 50, right: 20, top: 40, bottom: 60 },
    xAxis: { type: 'category', data: histograma.map((b) => b.rango), axisLabel: { rotate: 35 } },
    yAxis: { type: 'value', name: 'Frecuencia', splitLine: { lineStyle: { color: '#1e293b' } } },
    series: [
      { name: 'Frecuencia', type: 'bar', data: histograma.map((b) => b.frecuencia), itemStyle: { color: PALETTE.indigo, borderRadius: [6, 6, 0, 0] } },
      { name: 'Normal esperada', type: 'line', smooth: true, symbol: 'circle', data: histograma.map((b) => b.frecuenciaNormalEsperada), lineStyle: { color: PALETTE.amber, width: 3 }, itemStyle: { color: PALETTE.amber } },
    ],
  }), [histograma])
  return <BaseChart option={option} height={height} />
}
