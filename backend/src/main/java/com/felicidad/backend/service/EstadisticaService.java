package com.felicidad.backend.service;

import com.felicidad.backend.dto.RegistroDTO;
import com.felicidad.backend.dto.ResultadoAnalisisDTO;
import com.felicidad.backend.dto.ResultadoAnalisisDTO.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class EstadisticaService {

    public ResultadoAnalisisDTO analizar(List<RegistroDTO> registros) {
        return analizar(registros, Collections.emptyList());
    }

    public ResultadoAnalisisDTO analizar(List<RegistroDTO> registros, List<String> nombresItems) {
        if (registros == null || registros.isEmpty()) {
            throw new IllegalArgumentException("No hay registros válidos para analizar.");
        }

        double[] felicidad = registros.stream().mapToDouble(RegistroDTO::getTotalFelicidad).toArray();
        double[] edad = registros.stream().mapToDouble(RegistroDTO::getEdad).toArray();
        double[] trabaja = registros.stream().mapToDouble(r -> r.isTrabaja() ? 1.0 : 0.0).toArray();
        double[] beca = registros.stream().mapToDouble(r -> r.isBeca() ? 1.0 : 0.0).toArray();

        List<RegistroDTO> registrosConPromedio = registros.stream()
                .filter(r -> r.getPromedioNotas() != null && r.getPromedioNotas() > 0)
                .toList();
        double[] promedioValidos = registrosConPromedio.stream()
                .mapToDouble(RegistroDTO::getPromedioNotas)
                .toArray();
        double[] felicidadConPromedio = registrosConPromedio.stream()
                .mapToDouble(RegistroDTO::getTotalFelicidad)
                .toArray();

        EstadisticaDescriptiva statsFelicidad = calcularDescriptiva(felicidad);

        enriquecerRegistros(registros, felicidad, statsFelicidad);

        List<CorrelacionDTO> correlaciones = List.of(
                calcularCorrelacion("Edad vs. Felicidad", edad, felicidad),
                calcularCorrelacion("Promedio vs. Felicidad", promedioValidos, felicidadConPromedio),
                calcularCorrelacion("Trabaja (Sí=1, No=0) vs. Felicidad", trabaja, felicidad),
                calcularCorrelacion("Beca (Sí=1, No=0) vs. Felicidad", beca, felicidad)
        );

        List<RegistroDTO> grupoTrabaja = registros.stream().filter(RegistroDTO::isTrabaja).toList();
        List<RegistroDTO> grupoNoTrabaja = registros.stream().filter(r -> !r.isTrabaja()).toList();
        List<GrupoEstadisticaDTO> porTrabajo = List.of(
                calcularGrupo("Trabaja", grupoTrabaja),
                calcularGrupo("No trabaja", grupoNoTrabaja)
        );

        List<RegistroDTO> grupoBeca = registros.stream().filter(RegistroDTO::isBeca).toList();
        List<RegistroDTO> grupoSinBeca = registros.stream().filter(r -> !r.isBeca()).toList();
        List<GrupoEstadisticaDTO> porBeca = List.of(
                calcularGrupo("Tiene beca", grupoBeca),
                calcularGrupo("Sin beca", grupoSinBeca)
        );

        Map<String, List<RegistroDTO>> mapaGenero = registros.stream()
                .collect(Collectors.groupingBy(RegistroDTO::getGenero));
        List<GrupoEstadisticaDTO> porGenero = mapaGenero.entrySet().stream()
                .map(e -> calcularGrupo(e.getKey(), e.getValue()))
                .toList();

        List<ItemEstadisticaDTO> analisisItems = calcularAnalisisItems(registros, nombresItems);
        List<PuntoCurvaDTO> curva = generarCurvaNormal(statsFelicidad.getMedia(), statsFelicidad.getDesviacionEstandar());
        List<BinHistogramaDTO> histograma = generarHistograma(felicidad, statsFelicidad.getMedia(), statsFelicidad.getDesviacionEstandar());
        ConfiabilidadDTO confiabilidad = calcularConfiabilidad(registros);
        List<ComparativaHipotesisDTO> pruebasHipotesis = calcularPruebasHipotesis(
                grupoTrabaja, grupoNoTrabaja,
                grupoBeca, grupoSinBeca,
                mapaGenero.getOrDefault("Masculino", List.of()),
                mapaGenero.getOrDefault("Femenino", List.of())
        );

        ResumenProtocoloDTO resumenProtocolo = generarResumenProtocolo(
                registros.size(), statsFelicidad, correlaciones, confiabilidad,
                grupoTrabaja.size(), grupoNoTrabaja.size(), grupoBeca.size(), grupoSinBeca.size()
        );

        return ResultadoAnalisisDTO.builder()
                .totalRegistros(registros.size())
                .felicidad(statsFelicidad)
                .edad(calcularDescriptiva(edad))
                .promedioNotas(calcularDescriptiva(promedioValidos))
                .correlaciones(correlaciones)
                .porTrabajo(porTrabajo)
                .porBeca(porBeca)
                .porGenero(porGenero)
                .analisisItems(analisisItems)
                .curvaDistribucion(curva)
                .histogramaFelicidad(histograma)
                .confiabilidad(confiabilidad)
                .pruebasHipotesis(pruebasHipotesis)
                .resumenProtocolo(resumenProtocolo)
                .registros(registros)
                .build();
    }

    private void enriquecerRegistros(List<RegistroDTO> registros, double[] felicidad, EstadisticaDescriptiva statsGrupo) {
        double[] trabajaValores = registros.stream().filter(RegistroDTO::isTrabaja).mapToDouble(RegistroDTO::getTotalFelicidad).toArray();
        double[] noTrabajaValores = registros.stream().filter(r -> !r.isTrabaja()).mapToDouble(RegistroDTO::getTotalFelicidad).toArray();
        EstadisticaDescriptiva statsTrabaja = calcularDescriptiva(trabajaValores);
        EstadisticaDescriptiva statsNoTrabaja = calcularDescriptiva(noTrabajaValores);

        for (RegistroDTO r : registros) {
            double val = r.getTotalFelicidad();
            double z = statsGrupo.getDesviacionEstandar() > 0
                    ? (val - statsGrupo.getMedia()) / statsGrupo.getDesviacionEstandar()
                    : 0.0;
            double percentil = calcularPercentilEmpirico(val, felicidad);

            EstadisticaDescriptiva statsSubgrupo = r.isTrabaja() ? statsTrabaja : statsNoTrabaja;
            double[] valoresSubgrupo = r.isTrabaja() ? trabajaValores : noTrabajaValores;
            double zSub = statsSubgrupo.getDesviacionEstandar() > 0
                    ? (val - statsSubgrupo.getMedia()) / statsSubgrupo.getDesviacionEstandar()
                    : 0.0;
            double pSub = calcularPercentilEmpirico(val, valoresSubgrupo);

            String clasificacion;
            if (z > 0.5) {
                clasificacion = "Por encima del promedio";
            } else if (z < -0.5) {
                clasificacion = "Por debajo del promedio";
            } else {
                clasificacion = "En el promedio del grupo";
            }

            r.setPuntajeZ(redondear(z));
            r.setPercentil(redondear(percentil));
            r.setPuntajeZGrupoTrabajo(redondear(zSub));
            r.setPercentilGrupoTrabajo(redondear(pSub));
            r.setClasificacion(clasificacion);
        }
    }

    private double calcularPercentilEmpirico(double valor, double[] poblacion) {
        if (poblacion.length == 0) return 0.0;
        int menores = 0;
        int iguales = 0;
        for (double v : poblacion) {
            if (v < valor - 1e-9) menores++;
            else if (Math.abs(v - valor) <= 1e-9) iguales++;
        }
        return ((menores + 0.5 * iguales) / poblacion.length) * 100.0;
    }

    private EstadisticaDescriptiva calcularDescriptiva(double[] datos) {
        int n = datos.length;
        if (n == 0) {
            return EstadisticaDescriptiva.builder().cantidad(0).build();
        }
        double media = Arrays.stream(datos).average().orElse(0.0);
        double varianza = calcularVarianza(datos, media);
        double desviacion = Math.sqrt(varianza);
        double cv = media != 0 ? (desviacion / media) * 100.0 : 0.0;

        double[] ordenados = Arrays.copyOf(datos, n);
        Arrays.sort(ordenados);
        double q1 = percentilLineal(ordenados, 25.0);
        double mediana = percentilLineal(ordenados, 50.0);
        double q3 = percentilLineal(ordenados, 75.0);

        return EstadisticaDescriptiva.builder()
                .cantidad(n)
                .media(redondear(media))
                .varianza(redondear(varianza))
                .desviacionEstandar(redondear(desviacion))
                .coeficienteVariacion(redondear(cv))
                .mediana(redondear(mediana))
                .q1(redondear(q1))
                .q3(redondear(q3))
                .rangoIntercuartil(redondear(q3 - q1))
                .min(redondear(ordenados[0]))
                .max(redondear(ordenados[n - 1]))
                .build();
    }

    private double percentilLineal(double[] ordenados, double percentil) {
        int n = ordenados.length;
        if (n == 0) return 0.0;
        if (n == 1) return ordenados[0];
        double pos = (percentil / 100.0) * (n - 1);
        int idx = (int) Math.floor(pos);
        double frac = pos - idx;
        if (idx + 1 < n) {
            return ordenados[idx] + frac * (ordenados[idx + 1] - ordenados[idx]);
        }
        return ordenados[idx];
    }

    private double calcularVarianza(double[] datos, double media) {
        if (datos.length < 2) return 0.0;
        double suma = 0.0;
        for (double v : datos) {
            suma += Math.pow(v - media, 2);
        }
        return suma / (datos.length - 1); // Varianza muestral
    }

    private CorrelacionDTO calcularCorrelacion(String nombre, double[] x, double[] y) {
        int n = Math.min(x.length, y.length);
        if (n < 2) {
            return CorrelacionDTO.builder()
                    .variable(nombre)
                    .covarianza(0)
                    .pearsonR(0)
                    .rCuadrado(0)
                    .pendiente(0)
                    .intercepto(0)
                    .interpretacion("Sin datos suficientes")
                    .build();
        }
        double mediaX = Arrays.stream(x, 0, n).average().orElse(0.0);
        double mediaY = Arrays.stream(y, 0, n).average().orElse(0.0);

        double sumaXY = 0.0, sumaX2 = 0.0, sumaY2 = 0.0;
        for (int i = 0; i < n; i++) {
            double dx = x[i] - mediaX;
            double dy = y[i] - mediaY;
            sumaXY += dx * dy;
            sumaX2 += dx * dx;
            sumaY2 += dy * dy;
        }

        double covarianza = sumaXY / (n - 1);
        double denominador = Math.sqrt(sumaX2 * sumaY2);
        double r = (denominador == 0) ? 0.0 : sumaXY / denominador;
        double rCuadrado = r * r;
        double pendiente = (sumaX2 == 0) ? 0.0 : sumaXY / sumaX2;
        double intercepto = mediaY - pendiente * mediaX;

        return CorrelacionDTO.builder()
                .variable(nombre)
                .covarianza(redondear(covarianza))
                .pearsonR(redondear(r))
                .rCuadrado(redondear(rCuadrado))
                .pendiente(redondear(pendiente))
                .intercepto(redondear(intercepto))
                .interpretacion(interpretarPearson(r))
                .build();
    }

    private String interpretarPearson(double r) {
        double abs = Math.abs(r);
        String direccion = r >= 0 ? "positiva" : "negativa";
        if (abs < 0.1) return "Nula o despreciable";
        if (abs < 0.3) return "Correlación " + direccion + " débil";
        if (abs < 0.5) return "Correlación " + direccion + " moderada";
        if (abs < 0.7) return "Correlación " + direccion + " fuerte";
        return "Correlación " + direccion + " muy fuerte";
    }

    private GrupoEstadisticaDTO calcularGrupo(String etiqueta, List<RegistroDTO> grupo) {
        if (grupo.isEmpty()) {
            return GrupoEstadisticaDTO.builder()
                    .etiqueta(etiqueta)
                    .cantidad(0)
                    .curvaDistribucion(List.of())
                    .histograma(List.of())
                    .build();
        }
        double[] valores = grupo.stream().mapToDouble(RegistroDTO::getTotalFelicidad).toArray();
        EstadisticaDescriptiva stats = calcularDescriptiva(valores);
        List<PuntoCurvaDTO> curvaGrupo = generarCurvaNormal(stats.getMedia(), stats.getDesviacionEstandar());
        List<BinHistogramaDTO> histGrupo = generarHistograma(valores, stats.getMedia(), stats.getDesviacionEstandar());
        return GrupoEstadisticaDTO.builder()
                .etiqueta(etiqueta)
                .cantidad(grupo.size())
                .mediaFelicidad(stats.getMedia())
                .varianzaFelicidad(stats.getVarianza())
                .desviacionEstandar(stats.getDesviacionEstandar())
                .cvFelicidad(stats.getCoeficienteVariacion())
                .medianaFelicidad(stats.getMediana())
                .q1Felicidad(stats.getQ1())
                .q3Felicidad(stats.getQ3())
                .minFelicidad(stats.getMin())
                .maxFelicidad(stats.getMax())
                .curvaDistribucion(curvaGrupo)
                .histograma(histGrupo)
                .build();
    }

    private List<ItemEstadisticaDTO> calcularAnalisisItems(List<RegistroDTO> registros, List<String> nombresItems) {
        List<ItemEstadisticaDTO> resultado = new ArrayList<>();
        int numItems = registros.stream()
                .mapToInt(r -> r.getItems() != null ? r.getItems().size() : 0)
                .max()
                .orElse(0);

        for (int idx = 0; idx < numItems; idx++) {
            List<Double> valoresList = new ArrayList<>();
            List<Double> totalesList = new ArrayList<>();
            for (RegistroDTO r : registros) {
                if (r.getItems() != null && r.getItems().size() > idx) {
                    Double val = r.getItems().get(idx);
                    if (val != null) {
                        valoresList.add(val);
                        totalesList.add(r.getTotalFelicidad());
                    }
                }
            }

            double[] valoresItem = valoresList.stream().mapToDouble(Double::doubleValue).toArray();
            double[] totalesPareados = totalesList.stream().mapToDouble(Double::doubleValue).toArray();

            EstadisticaDescriptiva stats = calcularDescriptiva(valoresItem);
            CorrelacionDTO corr = calcularCorrelacion("Item " + (idx + 1), valoresItem, totalesPareados);

            String nombre = (nombresItems != null && idx < nombresItems.size() && !nombresItems.get(idx).isBlank())
                    ? nombresItems.get(idx)
                    : "Ítem " + (idx + 1);

            resultado.add(ItemEstadisticaDTO.builder()
                    .numeroItem(idx + 1)
                    .nombreItem(nombre)
                    .media(stats.getMedia())
                    .desviacionEstandar(stats.getDesviacionEstandar())
                    .correlacionConTotal(corr.getPearsonR())
                    .build());
        }
        return resultado;
    }

    private List<PuntoCurvaDTO> generarCurvaNormal(double media, double sigma) {
        List<PuntoCurvaDTO> puntos = new ArrayList<>();
        if (sigma <= 0) return puntos;

        int pasos = 60;
        double inicio = media - 3.5 * sigma;
        double fin = media + 3.5 * sigma;
        double incremento = (fin - inicio) / pasos;

        for (int i = 0; i <= pasos; i++) {
            double x = inicio + i * incremento;
            double exponente = -0.5 * Math.pow((x - media) / sigma, 2);
            double y = (1.0 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(exponente);
            puntos.add(new PuntoCurvaDTO(redondear(x), redondear(y)));
        }
        return puntos;
    }

    private List<BinHistogramaDTO> generarHistograma(double[] datos, double media, double sigma) {
        List<BinHistogramaDTO> bins = new ArrayList<>();
        int n = datos.length;
        if (n == 0) return bins;

        double min = Arrays.stream(datos).min().orElse(0.0);
        double max = Arrays.stream(datos).max().orElse(0.0);

        if (Math.abs(max - min) < 1e-9) {
            double inicio = min - 0.5;
            double fin = max + 0.5;
            bins.add(BinHistogramaDTO.builder()
                    .rango(String.format(Locale.US, "%.2f - %.2f", inicio, fin))
                    .inicio(redondear(inicio))
                    .fin(redondear(fin))
                    .centro(redondear(min))
                    .frecuencia(n)
                    .porcentaje(100.0)
                    .frecuenciaNormalEsperada(n)
                    .build());
            return bins;
        }

        int numBins = Math.max(5, Math.min(12, (int) Math.ceil(1.0 + Math.log(n) / Math.log(2.0))));
        double binWidth = (max - min) / numBins;

        for (int i = 0; i < numBins; i++) {
            double inicio = min + i * binWidth;
            double fin = (i == numBins - 1) ? max : min + (i + 1) * binWidth;
            double centro = (inicio + fin) / 2.0;

            int freq = 0;
            for (double v : datos) {
                if (i == numBins - 1) {
                    if (v >= inicio - 1e-9 && v <= fin + 1e-9) freq++;
                } else {
                    if (v >= inicio - 1e-9 && v < fin - 1e-9) freq++;
                }
            }

            double pdf = (sigma > 0)
                    ? (1.0 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((centro - media) / sigma, 2))
                    : 0.0;
            double esperada = n * binWidth * pdf;

            bins.add(BinHistogramaDTO.builder()
                    .rango(String.format(Locale.US, "%.2f - %.2f", inicio, fin))
                    .inicio(redondear(inicio))
                    .fin(redondear(fin))
                    .centro(redondear(centro))
                    .frecuencia(freq)
                    .porcentaje(redondear((freq * 100.0) / n))
                    .frecuenciaNormalEsperada(redondear(esperada))
                    .build());
        }
        return bins;
    }

    private ConfiabilidadDTO calcularConfiabilidad(List<RegistroDTO> registros) {
        int numItems = registros.stream()
                .mapToInt(r -> r.getItems() != null ? r.getItems().size() : 0)
                .max()
                .orElse(0);

        List<RegistroDTO> completas = registros.stream()
                .filter(r -> r.getItems() != null && r.getItems().size() == numItems
                        && r.getItems().stream().noneMatch(Objects::isNull))
                .toList();

        if (numItems < 2 || completas.size() < 2) {
            return ConfiabilidadDTO.builder()
                    .alfaCronbach(0.0)
                    .numItems(numItems)
                    .registrosCompletos(completas.size())
                    .interpretacion("Sin datos completos suficientes para calcular Alfa de Cronbach")
                    .build();
        }

        double sumaVarianzasItems = 0.0;
        for (int j = 0; j < numItems; j++) {
            final int idx = j;
            double[] vals = completas.stream().mapToDouble(r -> r.getItems().get(idx)).toArray();
            double mediaItem = Arrays.stream(vals).average().orElse(0.0);
            sumaVarianzasItems += calcularVarianza(vals, mediaItem);
        }

        double[] totalesSuma = completas.stream()
                .mapToDouble(r -> r.getItems().stream().mapToDouble(Double::doubleValue).sum())
                .toArray();
        double mediaTotal = Arrays.stream(totalesSuma).average().orElse(0.0);
        double varianzaTotal = calcularVarianza(totalesSuma, mediaTotal);

        double alfa = (varianzaTotal == 0.0)
                ? 0.0
                : ((double) numItems / (numItems - 1)) * (1.0 - (sumaVarianzasItems / varianzaTotal));

        return ConfiabilidadDTO.builder()
                .alfaCronbach(redondear(alfa))
                .numItems(numItems)
                .registrosCompletos(completas.size())
                .interpretacion(interpretarAlfa(alfa))
                .build();
    }

    private String interpretarAlfa(double alfa) {
        if (alfa >= 0.9) return "Excelente consistencia interna";
        if (alfa >= 0.8) return "Buena consistencia interna";
        if (alfa >= 0.7) return "Consistencia interna aceptable";
        if (alfa >= 0.6) return "Consistencia interna cuestionable";
        return "Consistencia interna baja";
    }

    private List<ComparativaHipotesisDTO> calcularPruebasHipotesis(
            List<RegistroDTO> trabaja, List<RegistroDTO> noTrabaja,
            List<RegistroDTO> beca, List<RegistroDTO> sinBeca,
            List<RegistroDTO> masculino, List<RegistroDTO> femenino) {

        return List.of(
                pruebaWelch("Trabaja vs. No trabaja", "Trabaja", trabaja, "No trabaja", noTrabaja),
                pruebaWelch("Tiene beca vs. Sin beca", "Tiene beca", beca, "Sin beca", sinBeca),
                pruebaWelch("Masculino vs. Femenino", "Masculino", masculino, "Femenino", femenino)
        );
    }

    private ComparativaHipotesisDTO pruebaWelch(
            String titulo, String nombreA, List<RegistroDTO> grupoA,
            String nombreB, List<RegistroDTO> grupoB) {

        int n1 = grupoA.size();
        int n2 = grupoB.size();
        if (n1 < 2 || n2 < 2) {
            return ComparativaHipotesisDTO.builder()
                    .comparativa(titulo)
                    .grupoA(nombreA)
                    .grupoB(nombreB)
                    .conclusion("Datos insuficientes en al menos un grupo para aplicar la prueba t de Welch.")
                    .tamanoEfecto("No aplicable")
                    .build();
        }

        double[] a = grupoA.stream().mapToDouble(RegistroDTO::getTotalFelicidad).toArray();
        double[] b = grupoB.stream().mapToDouble(RegistroDTO::getTotalFelicidad).toArray();

        double m1 = Arrays.stream(a).average().orElse(0.0);
        double m2 = Arrays.stream(b).average().orElse(0.0);
        double var1 = calcularVarianza(a, m1);
        double var2 = calcularVarianza(b, m2);

        double se1 = var1 / n1;
        double se2 = var2 / n2;
        double se = Math.sqrt(se1 + se2);

        double t;
        double df;
        double p;

        if (se == 0.0) {
            t = 0.0;
            df = n1 + n2 - 2.0;
            p = 1.0;
        } else {
            t = (m1 - m2) / se;
            double denomDf = (se1 * se1) / (n1 - 1.0) + (se2 * se2) / (n2 - 1.0);
            df = denomDf > 0 ? Math.pow(se1 + se2, 2) / denomDf : (n1 + n2 - 2.0);
            double x = df / (df + t * t);
            p = Math.max(0.0, Math.min(1.0, regularizedBeta(x, df / 2.0, 0.5)));
        }

        double varPooled = ((n1 - 1.0) * var1 + (n2 - 1.0) * var2) / (n1 + n2 - 2.0);
        double sdPooled = Math.sqrt(Math.max(0.0, varPooled));
        double dCohen = sdPooled > 0 ? (m1 - m2) / sdPooled : 0.0;
        String efecto = interpretarCohen(dCohen);
        boolean significativo = p < 0.05;

        String conclusion = significativo
                ? String.format(Locale.US, "Existe diferencia estadísticamente significativa entre %s y %s (p = %.4f < 0.05, efecto %s).",
                nombreA, nombreB, redondear(p), efecto.toLowerCase())
                : String.format(Locale.US, "No hay diferencia estadísticamente significativa entre %s y %s (p = %.4f >= 0.05).",
                nombreA, nombreB, redondear(p));

        return ComparativaHipotesisDTO.builder()
                .comparativa(titulo)
                .grupoA(nombreA)
                .grupoB(nombreB)
                .mediaA(redondear(m1))
                .mediaB(redondear(m2))
                .diferenciaMedias(redondear(m1 - m2))
                .estadisticoT(redondear(t))
                .gradosLibertad(redondear(df))
                .pValor(redondear(p))
                .estadisticamenteSignificativo(significativo)
                .dCohen(redondear(dCohen))
                .tamanoEfecto(efecto)
                .conclusion(conclusion)
                .build();
    }

    private String interpretarCohen(double d) {
        double abs = Math.abs(d);
        if (abs < 0.2) return "Despreciable";
        if (abs < 0.5) return "Pequeño";
        if (abs < 0.8) return "Mediano";
        return "Grande";
    }

    private ResumenProtocoloDTO generarResumenProtocolo(
            int total, EstadisticaDescriptiva felicidad, List<CorrelacionDTO> correlaciones,
            ConfiabilidadDTO confiabilidad, int trabajan, int noTrabajan, int conBeca, int sinBeca) {

        CorrelacionDTO mayorCorr = correlaciones.stream()
                .filter(c -> !"Sin datos suficientes".equals(c.getInterpretacion()))
                .max(Comparator.comparingDouble(c -> Math.abs(c.getPearsonR())))
                .orElse(null);

        String factorPrincipal = mayorCorr != null ? mayorCorr.getVariable() : "N/A";
        double rPrincipal = mayorCorr != null ? mayorCorr.getPearsonR() : 0.0;
        String interpPrincipal = mayorCorr != null ? mayorCorr.getInterpretacion().toLowerCase() : "sin datos";

        String conclusion = String.format(Locale.US,
                "Se analizaron %d estudiantes con una felicidad media de %.2f (DE = %.2f, CV = %.1f%%). " +
                        "El instrumento obtuvo un Alfa de Cronbach de %.3f (%s). " +
                        "La variable con mayor relación fue %s (r = %.3f, %s).",
                total, felicidad.getMedia(), felicidad.getDesviacionEstandar(), felicidad.getCoeficienteVariacion(),
                confiabilidad.getAlfaCronbach(), confiabilidad.getInterpretacion().toLowerCase(),
                factorPrincipal, rPrincipal, interpPrincipal);

        return ResumenProtocoloDTO.builder()
                .factorPrincipal(factorPrincipal)
                .correlacionPrincipal(rPrincipal)
                .cantidadTrabajan(trabajan)
                .cantidadNoTrabajan(noTrabajan)
                .cantidadConBeca(conBeca)
                .cantidadSinBeca(sinBeca)
                .conclusionGrupo(conclusion)
                .build();
    }

    // Beta incompleta regularizada I_x(a, b) para p-valor exacto de t de Student
    private double regularizedBeta(double x, double a, double b) {
        if (x <= 0.0) return 0.0;
        if (x >= 1.0) return 1.0;

        double bt = Math.exp(
                logGamma(a + b) - logGamma(a) - logGamma(b)
                        + a * Math.log(x) + b * Math.log(1.0 - x)
        );

        if (x < (a + 1.0) / (a + b + 2.0)) {
            return bt * betacf(a, b, x) / a;
        }
        return 1.0 - bt * betacf(b, a, 1.0 - x) / b;
    }

    private double betacf(double a, double b, double x) {
        final int maxIter = 200;
        final double eps = 3.0e-12;
        final double fpmin = 1.0e-30;

        double qab = a + b;
        double qap = a + 1.0;
        double qam = a - 1.0;
        double c = 1.0;
        double d = 1.0 - qab * x / qap;
        if (Math.abs(d) < fpmin) d = fpmin;
        d = 1.0 / d;
        double h = d;

        for (int m = 1; m <= maxIter; m++) {
            int m2 = 2 * m;
            double aa = m * (b - m) * x / ((qam + m2) * (a + m2));
            d = 1.0 + aa * d;
            if (Math.abs(d) < fpmin) d = fpmin;
            c = 1.0 + aa / c;
            if (Math.abs(c) < fpmin) c = fpmin;
            d = 1.0 / d;
            h *= d * c;

            aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
            d = 1.0 + aa * d;
            if (Math.abs(d) < fpmin) d = fpmin;
            c = 1.0 + aa / c;
            if (Math.abs(c) < fpmin) c = fpmin;
            d = 1.0 / d;
            double del = d * c;
            h *= del;
            if (Math.abs(del - 1.0) < eps) break;
        }
        return h;
    }

    private double logGamma(double z) {
        double[] coef = {
                76.18009172947146, -86.50532032941677, 24.01409824083091,
                -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5
        };
        double x = z;
        double y = z;
        double tmp = x + 5.5;
        tmp -= (x + 0.5) * Math.log(tmp);
        double ser = 1.000000000190015;
        for (double c : coef) {
            y += 1.0;
            ser += c / y;
        }
        return -tmp + Math.log(2.5066282746310005 * ser / x);
    }

    private double redondear(double valor) {
        if (Double.isNaN(valor) || Double.isInfinite(valor)) return 0.0;
        return Math.round(valor * 10000.0) / 10000.0;
    }
}