import { useMemo } from 'react'
import BaseChart from './BaseChart'
import { PALETTE } from '../../utils/formatters'

/** points: [[x,y]]; recta y = pendiente*x + intercepto */
export default function ScatterTrendChart({ points, pendiente, intercepto, xName, yName = 'Felicidad total', height = 320 }) {
  const option = useMemo(() => {
    const xs = points.map((p) => p[0])
    const x0 = Math.min(...xs)
    const x1 = Math.max(...xs)
    return {
      tooltip: { trigger: 'item' },
      grid: { left: 55, right: 20, top: 20, bottom: 45 },
      xAxis: { type: 'value', name: xName, nameLocation: 'middle', nameGap: 28, scale: true, splitLine: { lineStyle: { color: '#1e293b' } } },
      yAxis: { type: 'value', name: yName, scale: true, splitLine: { lineStyle: { color: '#1e293b' } } },
      series: [
        { type: 'scatter', symbolSize: 11, data: points, itemStyle: { color: PALETTE.sky, opacity: 0.8 } },
        {
          type: 'line', symbol: 'none', silent: true,
          data: [[x0, pendiente * x0 + intercepto], [x1, pendiente * x1 + intercepto]],
          lineStyle: { color: PALETTE.rose, width: 3, type: 'dashed' },
        },
      ],
    }
  }, [points, pendiente, intercepto, xName, yName])
  return <BaseChart option={option} height={height} />
}
