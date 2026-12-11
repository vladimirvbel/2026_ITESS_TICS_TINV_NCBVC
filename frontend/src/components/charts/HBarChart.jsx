import { useMemo } from 'react'
import BaseChart from './BaseChart'
import { PALETTE } from '../../utils/formatters'

export default function HBarChart({ categories, values, name, height = 300, domain }) {
  const option = useMemo(() => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 150, right: 30, top: 10, bottom: 30 },
    xAxis: { type: 'value', min: domain?.[0], max: domain?.[1], splitLine: { lineStyle: { color: '#1e293b' } } },
    yAxis: { type: 'category', inverse: true, data: categories, axisLabel: { width: 140, overflow: 'truncate' } },
    series: [{
      name,
      type: 'bar',
      data: values.map((v) => ({ value: v, itemStyle: { color: v < 0 ? PALETTE.rose : PALETTE.emerald, borderRadius: 4 } })),
      label: { show: true, position: 'right', color: '#e2e8f0', formatter: (p) => Number(p.value).toFixed(2) },
    }],
  }), [categories, values, name, domain])
  return <BaseChart option={option} height={height} />
}
