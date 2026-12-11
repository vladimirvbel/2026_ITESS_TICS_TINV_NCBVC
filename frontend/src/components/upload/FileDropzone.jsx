import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, FileSpreadsheet, Loader2, UploadCloud } from 'lucide-react'
import { useRef, useState } from 'react'

const MAX_BYTES = 10 * 1024 * 1024

function validate(file) {
  if (!/\.(xlsx|xls)$/i.test(file.name)) return 'Solo se aceptan archivos .xlsx o .xls'
  if (file.size > MAX_BYTES) return 'El archivo supera el limite de 10MB'
  return null
}

export default function FileDropzone({ onFile, loading, progress, error }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState(null)

  const handle = (file) => {
    if (!file) return
    const msg = validate(file)
    setLocalError(msg)
    if (!msg) onFile(file)
  }

  const shown = localError ? { error: localError, detalle: '' } : error

  return (
    <div className='mx-auto w-full max-w-2xl'>
      <motion.div
        animate={{ scale: dragging ? 1.03 : 1, borderColor: dragging ? '#818cf8' : 'rgba(255,255,255,0.15)' }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files?.[0]) }}
        onClick={() => !loading && inputRef.current?.click()}
        className='cursor-pointer rounded-3xl border-2 border-dashed bg-slate-900/60 p-12 text-center backdrop-blur'
      >
        <input ref={inputRef} type='file' accept='.xlsx,.xls' className='hidden' onChange={(e) => handle(e.target.files?.[0])} />
        <AnimatePresence mode='wait'>
          {loading ? (
            <motion.div key='loading' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Loader2 className='mx-auto animate-spin text-indigo-300' size={48} />
              <p className='mt-4 text-slate-200'>Analizando datos...</p>
              <div className='mx-auto mt-4 h-2 w-64 overflow-hidden rounded-full bg-slate-700'>
                <motion.div className='h-full bg-gradient-to-r from-indigo-400 to-emerald-400' animate={{ width: `${Math.max(progress, 8)}%` }} />
              </div>
            </motion.div>
          ) : (
            <motion.div key='idle' initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}>
                {dragging ? <FileSpreadsheet className='mx-auto text-emerald-300' size={52} /> : <UploadCloud className='mx-auto text-indigo-300' size={52} />}
              </motion.div>
              <p className='mt-4 text-lg text-white'>Arrastra tu Excel aqui o haz clic</p>
              <p className='mt-1 text-sm text-slate-400'>.xlsx / .xls · maximo 10MB</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {shown && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role='alert' className='mt-4 flex gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-left'>
            <AlertTriangle className='shrink-0 text-rose-300' />
            <div>
              <p className='font-medium text-rose-200'>{shown.error}</p>
              {shown.detalle && <p className='text-sm text-rose-200/70'>{shown.detalle}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
