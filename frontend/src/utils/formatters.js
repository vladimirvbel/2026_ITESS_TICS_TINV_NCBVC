export const fmt = (v, d = 2) => (v === null || v === undefined || Number.isNaN(Number(v)) ? '—' : Number(v).toFixed(d))

export const pValueLabel = (p) => (p === null || p === undefined ? '—' : p < 0.0001 ? '< 0.0001' : Number(p).toFixed(4))

/** Paleta oscura premium: #090A0F bg · #141724 surface · #8B5CF6 primary · #22D3EE secondary · #10B981 success */
export const PALETTE = {
  indigo: '#8B5CF6',
  violet: '#8B5CF6',
  sky: '#22D3EE',
  cyan: '#22D3EE',
  emerald: '#10B981',
  amber: '#F59E0B',
  rose: '#EF4444',
  slate: '#94A3B8',
}

export const GROUP_COLORS = [PALETTE.violet, PALETTE.cyan, PALETTE.emerald, PALETTE.amber]
