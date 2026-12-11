# Dashboard de Felicidad Estudiantil

Repositorio de la materia **Taller de Investigación 2026 · TI-701** (ITESS).

Aplicación web full-stack que recibe un archivo Excel con las respuestas de un instrumento de 29 ítems, calcula la estadística en el backend y la presenta en un dashboard interactivo con gráficas animadas.

- **Backend:** API REST en Spring Boot (Java 21) con Apache POI. No usa base de datos: todo se procesa en memoria.
- **Frontend:** React + Vite, Apache ECharts, Framer Motion y Tailwind CSS, con estilo glassmorphism sobre una paleta oscura.

---

## Características

- Carga de `.xlsx` / `.xls` (máx. 10 MB) con arrastrar y soltar, barra de progreso y manejo de errores.
- Indicadores principales con contadores animados, mini-gráficas de media acumulada y anillo de confiabilidad (alfa de Cronbach).
- Histograma y campana de Gauss con los alumnos reales como puntos, media pulsante y banda de ±1 desviación estándar.
- Comparación entre grupos (trabajo, beca, género) con curvas superpuestas, boxplots y prueba t de Welch con d de Cohen.
- Correlaciones con dispersión y recta de regresión lineal.
- Análisis por ítem ordenable por media o por impacto en la felicidad total.
- Sección **Yo vs. grupo**: busca un alumno y ve su puntaje Z, percentil y una conclusión personal generada automáticamente.
- Navegación lateral que resalta la sección activa al hacer scroll.

---

## Arquitectura

```
2026_ITESS_TICS_TINV_NCBVC/
├── backend/    Spring Boot (Gradle) · lectura del Excel y cálculos estadísticos
└── frontend/   React + Vite
    └── src/
        ├── services/     Cliente HTTP (axios)
        ├── hooks/        useAnalisis (idle | loading | success | error)
        ├── utils/        Formato numérico, paleta y narrativa
        └── components/
            ├── ui/         Card, StatCard, Segmented, Sparkline, RingGauge...
            ├── upload/     FileDropzone
            ├── charts/     Gráficas ECharts reutilizables
            └── dashboard/  Secciones del dashboard
```

El backend calcula toda la estadística para que el frontend se dedique a la visualización y la interacción. Los componentes siguen el principio de responsabilidad única, y el servicio HTTP se inyecta en el hook (inversión de dependencias).

---

## Cómo ejecutarlo

### Requisitos

- JDK 21
- Node.js 20 o superior

### Backend

```powershell
cd backend
.\gradlew.bat bootRun
```

Se expone en `http://localhost:8080`. CORS está habilitado para `http://localhost:5173`, `http://127.0.0.1:5173` y `http://localhost:3000`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. Si el backend usa otra dirección, define `VITE_API_URL` en un archivo `.env`.

Otros comandos: `npm run build` (producción) y `npm run lint`.

---

## API

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/analisis` | Recibe `multipart/form-data` con el campo `file` y devuelve el análisis completo en JSON. |
| `POST` | `/api/analisis/prueba` | Devuelve solo la lista limpia de registros. |

Los errores (`400` / `413`) responden con:

```json
{ "error": "Mensaje corto", "detalle": "Explicación para mostrar al usuario" }
```

### Procesamiento del Excel

1. Evalúa fórmulas y extrae los nombres de los 29 ítems desde la primera fila.
2. Descarta filas sin edad válida o sin ítems respondidos.
3. Normaliza booleanos (`Sí` / `No`) y género.
4. Trata `N/A` o vacíos en el promedio de notas como `null`.
5. Calcula la felicidad total como el promedio de los ítems respondidos.

---

## Fundamentos estadísticos

### Estadística descriptiva de primer orden

Resume la tendencia central, la dispersión y la forma de los datos del grupo.

- **Media aritmética:** centro de gravedad de los datos.

$$\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i$$

- **Mediana ($\tilde{x}$):** valor central de la distribución ordenada, inmune a valores atípicos extremos.
- **Varianza muestral:** dispersión cuadrática respecto a la media.

$$s^2 = \frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2$$

- **Desviación estándar:** dispersión en las mismas unidades que la variable original.

$$s = \sqrt{s^2}$$

- **Coeficiente de variación:** dispersión relativa, en porcentaje.

$$CV = \frac{s}{\bar{x}} \times 100\%$$

### Consistencia interna: alfa de Cronbach ($\alpha$)

Evalúa la confiabilidad y homogeneidad de los 29 ítems del instrumento.

$$\alpha = \frac{k}{k-1}\left(1-\frac{\sum_{i=1}^{k} s_i^2}{s_{total}^2}\right)$$

Donde $k=29$ ítems, $s_i^2$ es la varianza del ítem $i$ y $s_{total}^2$ es la varianza de la puntuación acumulada. Un valor $\alpha \ge 0.70$ indica confiabilidad aceptable, y $\alpha \ge 0.80$ indica buena consistencia interna.

### Covarianza y correlación de Pearson ($r$)

Determinan la dirección y la fuerza de la relación lineal entre dos variables continuas. $X$ es la variable independiente (edad o promedio) y $Y$ es la felicidad total.

$$Cov_{XY} = \frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})$$

$$r = \frac{Cov_{XY}}{s_X \cdot s_Y} = \frac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sqrt{\sum (x_i-\bar{x})^2 \sum (y_i-\bar{y})^2}}$$

El valor de $r$ oscila en $[-1, 1]$: $r>0$ indica correlación positiva, $r<0$ negativa y $r \approx 0$ ausencia de relación lineal.

### Función de densidad normal (campana de Gauss)

Modela la distribución del grupo bajo el supuesto de normalidad teórica.

$$f(x) = \frac{1}{s\sqrt{2\pi}}\, e^{-\frac{1}{2}\left(\frac{x-\bar{x}}{s}\right)^2}$$

El puntaje estandarizado Z ubica la posición individual frente al grupo.

$$Z = \frac{x_{personal}-\bar{x}}{s}$$

---

## Herramientas tecnológicas

| Tecnología | Uso |
|---|---|
| **Spring Boot (Java 21)** | Backend robusto que expone una arquitectura de servicios RESTful. |
| **Apache POI** | Analiza archivos `.xlsx`, evalúa fórmulas de celdas (PROMEDIO, SUMA) y extrae datos estructurados. |
| **React (Vite)** | Interfaz basada en componentes reactivos de alto rendimiento. |
| **Apache ECharts** | Gráficos interactivos: dispersión, campanas de Gauss continuas, boxplots y barras. |
| **Framer Motion** | Animaciones y transiciones de la interfaz. |
| **Tailwind CSS** | Diseño UI/UX responsivo y moderno. |

---

## Autoría

Proyecto académico del Instituto Tecnológico Superior de Salvatierra (ITESS), materia Taller de Investigación, 2026.
