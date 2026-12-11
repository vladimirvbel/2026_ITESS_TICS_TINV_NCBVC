import { useMemo } from 'react'
import BaseChart from './BaseChart'
import { PALETTE } from '../../utils/formatters'

const GRID = 'rgba(255,255,255,0.06)'

/** points: [[x,y]]; recta y = pendiente*x + intercepto. Los puntos caen escalonados, la recta se dibuja despues y el centro de masa pulsa. */
export default function ScatterTrendChart({ points, pendiente, intercepto, xName, yName = 'Felicidad total', height = 320 }) {
  const option = useMemo(() => {
    const xs = points.map((p) => p[0])
    const ys = points.map((p) => p[1])
    const x0 = Math.min(...xs)
    const x1 = Math.max(...xs)
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length
    const my = ys.reduce((a, b) => a + b, 0) / ys.length
    return {
      tooltip: { trigger: 'item' },
      grid: { left: 55, right: 20, top: 20, bottom: 45 },
      xAxis: { type: 'value', name: xName, nameLocation: 'middle', nameGap: 28, scale: true, splitLine: { lineStyle: { color: GRID } } },
      yAxis: { type: 'value', name: yName, scale: true, splitLine: { lineStyle: { color: GRID } } },
      series: [
        {
          name: 'Alumnos',
          type: 'scatter',
          symbolSize: 11,
          data: points,
          itemStyle: { color: PALETTE.cyan, opacity: 0.8, shadowBlur: 10, shadowColor: PALETTE.cyan },
          emphasis: { scale: 1.6, itemStyle: { opacity: 1 } },
          animationDuration: 700,
          animationEasing: 'bounceOut',
          animationDelay: (i) => i * 30,
          tooltip: { formatter: (p) => `${xName}: ${Number(p.value[0]).toFixed(2)}<br/>${yName}: ${Number(p.value[1]).toFixed(2)}` },
        },
        {
          name: 'Tendencia',
          type: 'line',
          symbol: 'none',
          silent: true,
          data: [[x0, pendiente * x0 + intercepto], [x1, pendiente * x1 + intercepto]],
          lineStyle: { color: PALETTE.violet, width: 3, shadowBlur: 14, shadowColor: PALETTE.violet },
          animationDuration: 1800,
          animationDelay: 900,
          animationEasing: 'cubicOut',
        },
        {
          name: 'Centro de masa',
          type: 'effectScatter',
          symbolSize: 13,
          data: [[mx, my]],
          rippleEffect: { scale: 4, brushType: 'stroke' },
          itemStyle: { color: PALETTE.emerald },
          tooltip: { formatter: () => 'Centro de masa (medias)' },
        },
      ],
    }
  }, [points, pendiente, intercepto, xName, yName])
  return <BaseChart option={option} height={height} />
}
