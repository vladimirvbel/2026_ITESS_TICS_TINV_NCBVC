import { ListOrdered } from 'lucide-react'
import { useMemo, useState } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import HBarChart from '../charts/HBarChart'

const SORTS = {
  media: { label: 'Mayor media', key: 'media' },
  impacto: { label: 'Mayor impacto', key: 'correlacionConTotal' },
}

export default function ItemsSection({ data }) {
  const [sort, setSort] = useState('media')
  const [asc, setAsc] = useState(false)

  const sorted = useMemo(() => {
    const k = SORTS[sort].key
    const list = [...(data.analisisItems ?? [])].sort((a, b) => (asc ? a[k] - b[k] : b[k] - a[k]))
    return list.slice(0, 15)
  }, [data, sort, asc])

  return (
    <section>
      <SectionHeader icon={ListOrdered} title='Analisis por item' subtitle='Top 15 segun el criterio seleccionado' />
      <div className='mb-4 flex flex-wrap gap-2'>
        {Object.entries(SORTS).map(([id, s]) => (
          <button key={id} type='button' onClick={() => setSort(id)} className={`rounded-full px-4 py-1.5 text-sm transition ${sort === id ? 'bg-indigo-500/40 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>{s.label}</button>
        ))}
        <button type='button' onClick={() => setAsc((v) => !v)} className='rounded-full bg-white/5 px-4 py-1.5 text-sm text-slate-300 hover:bg-white/10'>{asc ? 'Ascendente ↑' : 'Descendente ↓'}</button>
      </div>
      <Card>
        <HBarChart
          categories={sorted.map((i) => `${i.numeroItem}. ${i.nombreItem}`)}
          values={sorted.map((i) => i[SORTS[sort].key])}
          name={SORTS[sort].label}
          height={Math.max(300, sorted.length * 28)}
        />
      </Card>
    </section>
  )
}
