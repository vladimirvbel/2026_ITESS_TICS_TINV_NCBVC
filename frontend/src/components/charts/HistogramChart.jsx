import { useMemo } from 'react'
import BaseChart from './BaseChart'

/** Las barras crecen una a una y despues aparece la normal esperada. replayKey reinicia la animacion. */
export default function HistogramChart({ histograma = [], height = 340, replayKey = 0 }) {
  const option = useMemo(() => ({
    tooltip: { trigger: 'axis' },
    legend: { top: 0, textStyle: { color: '#94A3B8' } },
    grid: { left: 50, right: 20, top: 40, bottom: 60 },
    xAxis: { type: 'category', data: histograma.map((b) => b.rango), axisLabel: { rotate: 35 } },
    yAxis: { type: 'value', name: 'Frecuencia', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
    series: [
      {
        name: 'Frecuencia',
        type: 'bar',
        data: histograma.map((b) => b.frecuencia),
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#8B5CF6' }, { offset: 1, color: '#22D3EE55' }] },
        },
        animationDuration: 900,
        animationEasing: 'elasticOut',
        animationDelay: (i) => i * 110,
      },
      {
        name: 'Normal esperada',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        data: histograma.map((b) => b.frecuenciaNormalEsperada),
        lineStyle: { color: '#10B981', width: 3, shadowBlur: 12, shadowColor: '#10B981' },
        itemStyle: { color: '#10B981' },
        animationDuration: 1600,
        animationDelay: histograma.length * 110 + 200,
      },
    ],
  }), [histograma])
  return <BaseChart key={replayKey} option={option} height={height} />
}
