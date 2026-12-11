import { useMemo } from 'react'
import BaseChart from './BaseChart'

/**
 * series: [{ name, curva: [{x,y}], color }]
 * markers: [{ x, label, color }] -> lineas verticales animadas
 */
export default function NormalCurveChart({ series, markers = [], height = 340 }) {
  const option = useMemo(() => {
    const lines = series.map((s) => ({
      name: s.name,
      type: 'line',
      smooth: true,
      symbol: 'none',
      data: (s.curva ?? []).map((p) => [p.x, p.y]),
      lineStyle: { width: 3, color: s.color },
      areaStyle: { color: s.color, opacity: 0.15 },
    }))
    if (markers.length) {
      lines.push({
        name: 'Marcadores',
        type: 'line',
        data: [],
        markLine: {
          symbol: 'none',
          animationDuration: 1200,
          data: markers.map((m) => ({
            xAxis: m.x,
            lineStyle: { color: m.color, width: 3, type: 'solid' },
            label: { formatter: m.label, color: m.color, position: 'insideEndTop', fontWeight: 'bold' },
          })),
        },
      })
    }
    return {
      tooltip: { trigger: 'axis', ...{ valueFormatter: (v) => Number(v).toFixed(4) } },
      legend: { top: 0, textStyle: { color: '#cbd5e1' }, data: series.map((s) => s.name) },
      grid: { left: 50, right: 20, top: 40, bottom: 40 },
      xAxis: { type: 'value', name: 'Felicidad', scale: true, splitLine: { show: false } },
      yAxis: { type: 'value', name: 'Densidad', splitLine: { lineStyle: { color: '#1e293b' } } },
      series: lines,
    }
  }, [series, markers])
  return <BaseChart option={option} height={height} />
}
