import { fmt } from './formatters'

/** Genera el parrafo de conclusion personal (funcion pura). */
export function buildPersonalConclusion(data, registro) {
  const { felicidad, resumenProtocolo: rp, totalRegistros } = data
  const grupo = data.porTrabajo?.find((g) => g.etiqueta === (registro.trabaja ? 'Trabaja' : 'No trabaja'))
  const subgrupo = registro.trabaja ? 'quienes trabajan' : 'quienes no trabajan'
  return [
    `El grupo (${totalRegistros} alumnos) tiene una felicidad media de ${fmt(felicidad.media)} con desviacion estandar de ${fmt(felicidad.desviacionEstandar)}.`,
    rp?.conclusionGrupo ?? '',
    `La felicidad del grupo depende principalmente de ${rp?.factorPrincipal ?? 'los factores analizados'} (r = ${fmt(rp?.correlacionPrincipal)}).`,
    `Yo obtuve ${fmt(registro.totalFelicidad)} (${registro.clasificacion}), con puntaje Z de ${fmt(registro.puntajeZ)}, es decir, en el percentil ${fmt(registro.percentil, 1)} del grupo completo.`,
    grupo ? `Entre ${subgrupo} (media ${fmt(grupo.mediaFelicidad)}), estoy en el percentil ${fmt(registro.percentilGrupoTrabajo, 1)} (Z = ${fmt(registro.puntajeZGrupoTrabajo)}).` : '',
  ]
    .filter(Boolean)
    .join(' ')
}
