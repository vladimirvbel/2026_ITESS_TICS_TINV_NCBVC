import { useMemo } from 'react'
import BaseChart from './BaseChart'

/** Interpola la curva para ubicar un valor real sobre ella. */
const yAt = (curva, x) => {
  if (!curva?.length) return 0
  const i = curva.findIndex((p) => p.x >= x)
  if (i <= 0) return curva[0].y
  const a = curva[i - 1]
  const b = curva[i]
  return a.y + ((x - a.x) / (b.x - a.x || 1)) * (b.y - a.y)
}

const gradient = (c) => ({
  type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: `${c}73` }, { offset: 1, color: `${c}00` }],
})

/**
 * series: [{ name, curva: [{x,y}], color }]
 * points: [{ x, label }]  alumnos reales que caen sobre la campana
 * stats: { media, de }    marca la media (pulso) y la banda +-1 DE
 * markers: [{ x, label, color }]
 */
export default function NormalCurveChart({ series, points = [], stats, markers = [], height = 340 }) {
  const option = useMemo(() => {
    const base = series[0]?.curva
    const lines = series.map((s, i) => ({
      name: s.name,
      type: 'line',
      smooth: true,
      symbol: 'none',
      data: (s.curva ?? []).map((p) => [p.x, p.y]),
      lineStyle: { width: 3, color: s.color, shadowBlur: 16, shadowColor: s.color },
      areaStyle: { color: gradient(s.color) },
      animationDuration: 2400,
      markArea: i === 0 && stats ? { silent: true, itemStyle: { color: 'rgba(34,211,238,0.07)' }, data: [[{ xAxis: stats.media - stats.de }, { xAxis: stats.media + stats.de }]] } : undefined,
    }))
    const extra = []
    if (points.length) {
      extra.push({
        name: 'Alumnos',
        type: 'scatter',
        symbolSize: 7,
        data: points.filter((p) => p.x != null).map((p) => ({ value: [p.x, yAt(base, p.x)], name: p.label })),
        itemStyle: { color: '#22D3EE', opacity: 0.85 },
        animationDelay: (i) => 1400 + i * 35,
        animationDuration: 600,
        animationEasing: 'bounceOut',
        tooltip: { formatter: (p) => `${p.name ?? 'Alumno'}<br/>Felicidad: ${Number(p.value[0]).toFixed(2)}` },
      })
    }
    if (stats && base) {
      extra.push({
        name: 'Media',
        type: 'effectScatter',
        symbolSize: 13,
        data: [[stats.media, yAt(base, stats.media)]],
        rippleEffect: { scale: 4, brushType: 'stroke' },
        itemStyle: { color: '#10B981' },
        tooltip: { formatter: () => `Media: ${Number(stats.media).toFixed(2)}` },
      })
    }
    if (markers.length) {
      extra.push({
        name: 'Marcadores',
        type: 'line',
        data: [],
        markLine: {
          symbol: 'none',
          animationDuration: 1400,
          data: markers.map((m) => ({
            xAxis: m.x,
            lineStyle: { color: m.color, width: 3 },
            label: { formatter: m.label, color: m.color, position: 'insideEndTop', fontWeight: 'bold' },
          })),
        },
      })
    }
    return {
      tooltip: { trigger: 'item' },
      legend: { top: 0, textStyle: { color: '#94A3B8' }, data: series.map((s) => s.name) },
      grid: { left: 50, right: 20, top: 40, bottom: 40 },
      xAxis: { type: 'value', name: 'Felicidad', scale: true, splitLine: { show: false } },
      yAxis: { type: 'value', name: 'Densidad', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
      series: [...lines, ...extra],
    }
  }, [series, points, stats, markers])
  return <BaseChart option={option} height={height} />
}
