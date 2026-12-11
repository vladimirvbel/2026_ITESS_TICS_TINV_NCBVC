import { useMemo } from 'react'
import BaseChart from './BaseChart'

const grad = (a, b) => ({ type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: a }, { offset: 1, color: b }] })

/**
 * items: [{ id, num, text, generic, value }]
 * Etiqueta con ancho fijo y alineada a la izquierda: numero (o solo 'Item NN') + nombre, sin repetir.
 */
export default function HBarChart({ items = [], name, height = 300, domain }) {
  const option = useMemo(() => {
    const byId = Object.fromEntries(items.map((i) => [i.id, i]))
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (ps) => {
          const p = ps[0]
          const it = byId[p.name]
          return `${it?.generic ? it.text : `${it?.num}. ${it?.text}`}<br/>${name}: <b>${Number(p.value).toFixed(2)}</b>`
        },
      },
      grid: { left: 205, right: 40, top: 10, bottom: 30 },
      xAxis: { type: 'value', min: domain?.[0], max: domain?.[1], splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
      yAxis: {
        type: 'category',
        inverse: true,
        data: items.map((i) => i.id),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          margin: 12,
          formatter: (id) => {
            const it = byId[id]
            return it?.generic ? `{g|${it.text}}` : `{n|${it?.num}}{t|${it?.text}}`
          },
          rich: {
            n: { width: 30, align: 'left', color: '#22D3EE', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' },
            t: { width: 150, align: 'left', color: '#CBD5E1', overflow: 'truncate' },
            g: { width: 180, align: 'left', color: '#CBD5E1' },
          },
        },
      },
      series: [{
        name,
        type: 'bar',
        barWidth: '62%',
        animationDuration: 900,
        animationEasing: 'cubicOut',
        animationDelay: (i) => i * 60,
        data: items.map((i) => ({
          value: i.value,
          itemStyle: {
            borderRadius: [0, 8, 8, 0],
            color: i.value < 0 ? grad('#EF444455', '#EF4444') : grad('#8B5CF6', '#22D3EE'),
          },
        })),
        emphasis: { itemStyle: { shadowBlur: 18, shadowColor: '#22D3EE' } },
        label: { show: true, position: 'right', color: '#E2E8F0', fontFamily: 'JetBrains Mono, monospace', formatter: (p) => Number(p.value).toFixed(2) },
      }],
    }
  }, [items, name, domain])
  return <BaseChart option={option} height={height} />
}
