import { ListOrdered } from 'lucide-react'
import { useMemo, useState } from 'react'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import HBarChart from '../charts/HBarChart'
import Segmented from '../ui/Segmented'

const SORTS = {
  media: { label: 'Mayor media', key: 'media' },
  impacto: { label: 'Mayor impacto', key: 'correlacionConTotal' },
}

const GENERIC = /^[ií]tem[ ]*[0-9]+$/i

/** Una sola etiqueta por item: si el nombre es generico (Item 3) se muestra 'Ítem 03'; si no, numero + nombre sin repetir el numero. */
function toLabel(i) {
  const num = i.numeroItem
  const raw = String(i.nombreItem ?? '').trim()
  const generic = !raw || GENERIC.test(raw)
  const text = generic ? `Ítem ${String(num).padStart(2, '0')}` : raw.replace(/^[0-9]+[ ]*[.:)-][ ]*/, '')
  return { id: String(num), num: String(num).padStart(2, '0'), text, generic, value: null }
}

export default function ItemsSection({ data }) {
  const [sort, setSort] = useState('media')
  const [asc, setAsc] = useState(false)

  const items = useMemo(() => {
    const k = SORTS[sort].key
    return [...(data.analisisItems ?? [])]
      .sort((a, b) => (asc ? a[k] - b[k] : b[k] - a[k]))
      .slice(0, 15)
      .map((i) => ({ ...toLabel(i), value: i[k] }))
  }, [data, sort, asc])

  return (
    <section>
      <SectionHeader icon={ListOrdered} title='Análisis por ítem' subtitle='Top 15 según el criterio seleccionado' />
      <div className='mb-4 flex flex-wrap items-center gap-3'>
        <Segmented id='items-sort' value={sort} onChange={setSort} options={Object.entries(SORTS).map(([id, s]) => ({ id, label: s.label }))} />
        <button type='button' onClick={() => setAsc((v) => !v)} className='rounded-xl bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10'>{asc ? 'Ascendente ↑' : 'Descendente ↓'}</button>
      </div>
      <Card>
        <HBarChart items={items} name={SORTS[sort].label} height={Math.max(300, items.length * 30)} />
      </Card>
    </section>
  )
}
