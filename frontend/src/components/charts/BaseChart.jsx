import ReactECharts from 'echarts-for-react'

const BASE = {
  backgroundColor: 'transparent',
  color: ['#8B5CF6', '#22D3EE', '#10B981', '#F59E0B', '#EF4444'],
  textStyle: { color: '#94A3B8', fontFamily: 'Inter, system-ui, sans-serif' },
  animationDuration: 1000,
  animationEasing: 'cubicOut',
  tooltip: {
    backgroundColor: 'rgba(20,23,36,0.85)',
    borderColor: 'rgba(255,255,255,0.1)',
    textStyle: { color: '#F8FAFC' },
    extraCssText: 'backdrop-filter: blur(10px); border-radius: 12px;',
  },
}

export default function BaseChart({ option, height = 340 }) {
  return <ReactECharts option={{ ...BASE, ...option }} style={{ height }} notMerge lazyUpdate />
}
