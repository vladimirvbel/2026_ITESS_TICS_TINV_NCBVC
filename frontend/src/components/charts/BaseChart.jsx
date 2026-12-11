import ReactECharts from 'echarts-for-react'

const BASE = {
  backgroundColor: 'transparent',
  textStyle: { color: '#cbd5e1' },
  animationDuration: 900,
  animationEasing: 'cubicOut',
  tooltip: { backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
}

export default function BaseChart({ option, height = 340 }) {
  return <ReactECharts option={{ ...BASE, ...option }} style={{ height }} notMerge lazyUpdate />
}
