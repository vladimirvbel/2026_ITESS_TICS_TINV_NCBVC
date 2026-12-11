export const fmt = (v, d = 2) => (v === null || v === undefined || Number.isNaN(Number(v)) ? '—' : Number(v).toFixed(d))

export const pValueLabel = (p) => (p === null || p === undefined ? '—' : p < 0.0001 ? '< 0.0001' : Number(p).toFixed(4))

export const PALETTE = {
  indigo: '#818cf8',
  emerald: '#34d399',
  amber: '#fbbf24',
  rose: '#fb7185',
  sky: '#38bdf8',
  violet: '#a78bfa',
  slate: '#94a3b8',
}

export const GROUP_COLORS = [PALETTE.indigo, PALETTE.amber, PALETTE.emerald, PALETTE.rose]
