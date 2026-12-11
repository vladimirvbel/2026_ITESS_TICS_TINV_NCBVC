package com.felicidad.backend;

import com.felicidad.backend.dto.RegistroDTO;
import com.felicidad.backend.dto.ResultadoAnalisisDTO;
import com.felicidad.backend.service.EstadisticaService;
import com.felicidad.backend.service.ExcelService;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class AnalisisBackendTests {

    private final ExcelService excelService = new ExcelService();
    private final EstadisticaService estadisticaService = new EstadisticaService();

    @Test
    void limpiaExcelNormalizaGeneroMantieneConsistenciaDeTotalYManejaPromediosFaltantes() throws Exception {
        byte[] xlsx = crearExcelDePrueba();
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "encuesta.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                xlsx
        );

        ExcelService.ExcelLeido leido = excelService.leerExcelCompleto(file);
        List<RegistroDTO> registros = leido.registros();

        // Deben entrar 3 filas válidas (la fila 4 tiene edad vacía y debe descartarse)
        assertEquals(3, registros.size());
        assertEquals(29, leido.nombresItems().size());
        assertEquals("Me siento optimista", leido.nombresItems().get(0));
        assertEquals("Ítem 2", leido.nombresItems().get(1));

        // Punto 1: "Mujer" -> "Femenino", "Masculine" -> "Masculino", "Hombre" -> "Masculino"
        assertEquals("Femenino", registros.get(0).getGenero());
        assertEquals("Masculino", registros.get(1).getGenero());
        assertEquals("Masculino", registros.get(2).getGenero());

        // Punto 2: totalFelicidad consistente (promedio de ítems respondidos, aunque col AL tenga suma o esté vacía)
        assertEquals(4.0, registros.get(0).getTotalFelicidad(), 0.0001);
        assertEquals(2.0, registros.get(1).getTotalFelicidad(), 0.0001);
        assertEquals(5.0, registros.get(2).getTotalFelicidad(), 0.0001);

        // Punto 3: "N/A" en promedioNotas no descarta al alumno y se guarda como null (no 0.0)
        assertEquals(90.0, registros.get(0).getPromedioNotas(), 0.0001);
        assertNull(registros.get(1).getPromedioNotas());
        assertEquals(95.0, registros.get(2).getPromedioNotas(), 0.0001);

        // Análisis estadístico completo
        ResultadoAnalisisDTO resultado = estadisticaService.analizar(registros, leido.nombresItems());

        assertEquals(3, resultado.getTotalRegistros());
        assertEquals(2, resultado.getPromedioNotas().getCantidad());
        assertEquals(92.5, resultado.getPromedioNotas().getMedia(), 0.0001);
        assertEquals(3.6667, resultado.getFelicidad().getMedia(), 0.0001);
        assertEquals(4.0, resultado.getFelicidad().getMediana(), 0.0001);

        // Cuartiles, IQR y CV
        assertTrue(resultado.getFelicidad().getQ3() >= resultado.getFelicidad().getQ1());
        assertEquals(resultado.getFelicidad().getQ3() - resultado.getFelicidad().getQ1(),
                resultado.getFelicidad().getRangoIntercuartil(), 0.0002);
        assertTrue(resultado.getFelicidad().getCoeficienteVariacion() > 0);

        // Regresión lineal y R^2
        ResultadoAnalisisDTO.CorrelacionDTO corrProm = resultado.getCorrelaciones().stream()
                .filter(c -> c.getVariable().startsWith("Promedio"))
                .findFirst()
                .orElseThrow();
        assertEquals(1.0, corrProm.getPearsonR(), 0.0001);
        assertEquals(1.0, corrProm.getRCuadrado(), 0.0001);
        assertEquals(0.2, corrProm.getPendiente(), 0.0001);
        assertEquals(-14.0, corrProm.getIntercepto(), 0.0001);

        // Grupos con mediana, min, max, curva normal e histograma
        ResultadoAnalisisDTO.GrupoEstadisticaDTO trabaja = resultado.getPorTrabajo().get(0);
        assertEquals("Trabaja", trabaja.getEtiqueta());
        assertEquals(2, trabaja.getCantidad());
        assertEquals(4.5, trabaja.getMediaFelicidad(), 0.0001);
        assertEquals(4.0, trabaja.getMinFelicidad(), 0.0001);
        assertEquals(5.0, trabaja.getMaxFelicidad(), 0.0001);
        assertEquals(61, trabaja.getCurvaDistribucion().size());
        assertFalse(trabaja.getHistograma().isEmpty());

        // Histograma total suma exactamente N = 3
        int sumaFrecuencias = resultado.getHistogramaFelicidad().stream()
                .mapToInt(ResultadoAnalisisDTO.BinHistogramaDTO::getFrecuencia)
                .sum();
        assertEquals(3, sumaFrecuencias);

        // Puntaje Z y percentil individual para Yo vs Grupo
        // Registro 1 (total = 2.0) es el menor -> percentil = (0 + 0.5)/3 * 100 = 16.6667, z < -0.5
        assertEquals(16.6667, registros.get(1).getPercentil(), 0.001);
        assertTrue(registros.get(1).getPuntajeZ() < -0.5);
        assertEquals("Por debajo del promedio", registros.get(1).getClasificacion());
        // Registro 2 (total = 5.0) es el mayor -> percentil = (2 + 0.5)/3 * 100 = 83.3333, z > 0.5
        assertEquals(83.3333, registros.get(2).getPercentil(), 0.001);
        assertEquals("Por encima del promedio", registros.get(2).getClasificacion());

        // Resumen del protocolo
        assertNotNull(resultado.getResumenProtocolo());
        assertEquals(2, resultado.getResumenProtocolo().getCantidadTrabajan());
        assertEquals(1, resultado.getResumenProtocolo().getCantidadNoTrabajan());
        assertTrue(resultado.getResumenProtocolo().getConclusionGrupo().contains("3 estudiantes"));

        // Ítems con encabezado
        assertEquals("Me siento optimista", resultado.getAnalisisItems().get(0).getNombreItem());
    }

    @Test
    void calculaAlfaDeCronbachYPruebaTDeWelchConPrecision() {
        List<RegistroDTO> registros = new ArrayList<>();
        // Grupo A (Trabaja = true): 5 alumnos con variación consistente entre ítems
        double[][] matrizA = {
                {4, 4, 5, 4, 5},
                {3, 4, 4, 3, 4},
                {5, 5, 5, 4, 5},
                {4, 3, 4, 4, 4},
                {2, 3, 3, 2, 3}
        };
        for (int i = 0; i < matrizA.length; i++) {
            registros.add(crearRegistroSintetico("A" + i, true, i % 2 == 0, "Masculino", 20 + i, 85.0 + i, matrizA[i]));
        }

        // Grupo B (Trabaja = false): 5 alumnos con puntajes claramente más bajos
        double[][] matrizB = {
                {1, 2, 1, 2, 1},
                {2, 2, 2, 1, 2},
                {1, 1, 2, 1, 1},
                {2, 3, 2, 2, 2},
                {1, 2, 1, 1, 2}
        };
        for (int i = 0; i < matrizB.length; i++) {
            registros.add(crearRegistroSintetico("B" + i, false, i % 2 == 0, "Femenino", 19 + i, 80.0 + i, matrizB[i]));
        }

        ResultadoAnalisisDTO res = estadisticaService.analizar(registros);

        // Alfa de Cronbach debe ser alto (> 0.85) porque los ítems varían consistentemente juntos
        assertNotNull(res.getConfiabilidad());
        assertEquals(5, res.getConfiabilidad().getNumItems());
        assertEquals(10, res.getConfiabilidad().getRegistrosCompletos());
        assertTrue(res.getConfiabilidad().getAlfaCronbach() > 0.85,
                "Se esperaba Alfa > 0.85 pero fue " + res.getConfiabilidad().getAlfaCronbach());

        // Prueba t de Welch para Trabaja vs No trabaja: diferencia muy significativa (p < 0.01)
        ResultadoAnalisisDTO.ComparativaHipotesisDTO tTrabajo = res.getPruebasHipotesis().get(0);
        assertEquals("Trabaja vs. No trabaja", tTrabajo.getComparativa());
        assertTrue(tTrabajo.isEstadisticamenteSignificativo());
        assertTrue(tTrabajo.getPValor() < 0.01, "Se esperaba p < 0.01 pero fue " + tTrabajo.getPValor());
        assertTrue(tTrabajo.getEstadisticoT() > 3.0);
        assertEquals("Grande", tTrabajo.getTamanoEfecto());
    }

    @Test
    void rechazaArchivoVacioConIllegalArgumentException() {
        MockMultipartFile emptyFile = new MockMultipartFile("file", "vacio.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", new byte[0]);
        assertThrows(IllegalArgumentException.class, () -> excelService.leerExcelCompleto(emptyFile));
    }

    private RegistroDTO crearRegistroSintetico(String id, boolean trabaja, boolean beca, String genero,
                                               int edad, double promedio, double[] valoresItems) {
        List<Double> items = new ArrayList<>();
        double suma = 0;
        for (double v : valoresItems) {
            items.add(v);
            suma += v;
        }
        return RegistroDTO.builder()
                .numeroControl(id)
                .nombre("Alumno " + id)
                .genero(genero)
                .edad(edad)
                .trabaja(trabaja)
                .beca(beca)
                .promedioNotas(promedio)
                .items(items)
                .totalFelicidad(suma / valoresItems.length)
                .build();
    }

    private byte[] crearExcelDePrueba() throws Exception {
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Respuestas");

            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("NoControl");
            header.createCell(1).setCellValue("Nombre");
            header.createCell(2).setCellValue("Genero");
            header.createCell(3).setCellValue("Edad");
            header.createCell(4).setCellValue("Trabaja");
            header.createCell(6).setCellValue("Beca");
            header.createCell(7).setCellValue("Promedio");
            header.createCell(8).setCellValue("Me siento optimista");

            Row r1 = sheet.createRow(1);
            r1.createCell(0).setCellValue("21001");
            r1.createCell(1).setCellValue("Ana");
            r1.createCell(2).setCellValue("Mujer");
            r1.createCell(3).setCellValue(20);
            r1.createCell(4).setCellValue("Sí");
            r1.createCell(6).setCellValue("No");
            r1.createCell(7).setCellValue(90);
            for (int c = 8; c <= 36; c++) r1.createCell(c).setCellValue(4);
            r1.createCell(37).setCellFormula("SUM(I2:AK2)");

            Row r2 = sheet.createRow(2);
            r2.createCell(0).setCellValue("21002");
            r2.createCell(1).setCellValue("Luis");
            r2.createCell(2).setCellValue("Masculine");
            r2.createCell(3).setCellValue(22);
            r2.createCell(4).setCellValue("No");
            r2.createCell(6).setCellValue("Si");
            r2.createCell(7).setCellValue("N/A");
            for (int c = 8; c <= 35; c++) r2.createCell(c).setCellValue(2);

            Row r3 = sheet.createRow(3);
            r3.createCell(0).setCellValue("21003");
            r3.createCell(1).setCellValue("Carlos");
            r3.createCell(2).setCellValue("Hombre");
            r3.createCell(3).setCellValue(21);
            r3.createCell(4).setCellValue("si");
            r3.createCell(6).setCellValue("no");
            r3.createCell(7).setCellValue("95,0");
            for (int c = 8; c <= 36; c++) r3.createCell(c).setCellValue(5);

            Row r4 = sheet.createRow(4);
            r4.createCell(0).setCellValue("21004");
            r4.createCell(1).setCellValue("Incompleto");

            wb.write(out);
            return out.toByteArray();
        }
    }
}
