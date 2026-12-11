package com.felicidad.backend.service;

import com.felicidad.backend.dto.RegistroDTO;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;

@Service
public class ExcelService {

    private static final int COL_ITEM_INICIO = 8;
    private static final int COL_ITEM_FIN = 36;
    private final DataFormatter dataFormatter = new DataFormatter();

    public record ExcelLeido(List<RegistroDTO> registros, List<String> nombresItems) {}

    public List<RegistroDTO> leerYLimpiarExcel(MultipartFile file) throws Exception {
        return leerExcelCompleto(file).registros();
    }

    public ExcelLeido leerExcelCompleto(MultipartFile file) throws Exception {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("El archivo Excel está vacío o no fue proporcionado.");
        }
        List<RegistroDTO> registros = new ArrayList<>();
        List<String> nombresItems = new ArrayList<>();

        try (InputStream is = file.getInputStream();
             Workbook workbook = WorkbookFactory.create(is)) {

            Sheet sheet = workbook.getSheetAt(0);
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();

            Row headerRow = sheet.getRow(0);
            for (int col = COL_ITEM_INICIO; col <= COL_ITEM_FIN; col++) {
                int numItem = col - COL_ITEM_INICIO + 1;
                String titulo = headerRow != null ? leerTexto(headerRow.getCell(col)) : "";
                nombresItems.add(titulo.isEmpty() ? "Ítem " + numItem : titulo);
            }

            // Empezamos en i = 1 para saltar la fila de encabezados
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null || esFilaVacia(row)) {
                    continue;
                }

                try {
                    String numControl = leerTexto(row.getCell(0));                  // Col A
                    String nombre = leerTexto(row.getCell(1));                      // Col B
                    String genero = normalizarGenero(leerTexto(row.getCell(2)));    // Col C
                    Double edadRaw = leerNumeroOpcional(row.getCell(3), evaluator); // Col D
                    int edad = edadRaw != null ? (int) Math.round(edadRaw) : 0;
                    boolean trabaja = leerBooleano(row.getCell(4));                 // Col E
                    // Col F (índice 5) está vacía, la saltamos
                    boolean beca = leerBooleano(row.getCell(6));                    // Col G

                    Double promedioRaw = leerNumeroOpcional(row.getCell(7), evaluator); // Col H
                    Double promedioNotas = (promedioRaw != null && promedioRaw > 0) ? promedioRaw : null;

                    // Leer ítems 1 al 29 (columnas I=8 hasta AK=36 inclusive)
                    List<Double> items = new ArrayList<>();
                    double sumaItems = 0.0;
                    int itemsRespondidos = 0;
                    for (int col = COL_ITEM_INICIO; col <= COL_ITEM_FIN; col++) {
                        Double valorItem = leerNumeroOpcional(row.getCell(col), evaluator);
                        items.add(valorItem);
                        if (valorItem != null) {
                            sumaItems += valorItem;
                            itemsRespondidos++;
                        }
                    }

                    // Calcular siempre totalFelicidad como promedio consistente de ítems respondidos
                    double total = itemsRespondidos > 0 ? (sumaItems / itemsRespondidos) : 0.0;

                    // Filtro básico de limpieza: descartar registros sin edad válida o sin ítems respondidos
                    if (edad > 0 && itemsRespondidos > 0) {
                        registros.add(RegistroDTO.builder()
                                .numeroControl(numControl)
                                .nombre(nombre)
                                .genero(genero)
                                .edad(edad)
                                .trabaja(trabaja)
                                .beca(beca)
                                .promedioNotas(promedioNotas)
                                .items(items)
                                .totalFelicidad(total)
                                .build());
                    }
                } catch (Exception e) {
                    // Si una fila tiene formato irrecuperable, la omitimos sin tumbar el proceso
                    System.err.println("Fila " + (i + 1) + " omitida por formato inválido: " + e.getMessage());
                }
            }
        }
        return new ExcelLeido(registros, nombresItems);
    }

    private boolean esFilaVacia(Row row) {
        Cell celdaEdad = row.getCell(3);
        Cell celdaNombre = row.getCell(1);
        return (celdaEdad == null || celdaEdad.getCellType() == CellType.BLANK)
                && (celdaNombre == null || celdaNombre.getCellType() == CellType.BLANK);
    }

    private String leerTexto(Cell cell) {
        if (cell == null) return "";
        return dataFormatter.formatCellValue(cell).trim();
    }

    private Double leerNumeroOpcional(Cell cell, FormulaEvaluator evaluator) {
        if (cell == null) return null;
        CellType type = cell.getCellType();
        if (type == CellType.BLANK) return null;

        if (type == CellType.FORMULA) {
            CellValue evaluated = evaluator.evaluate(cell);
            if (evaluated == null) return null;
            if (evaluated.getCellType() == CellType.NUMERIC) {
                return evaluated.getNumberValue();
            }
            if (evaluated.getCellType() == CellType.STRING) {
                return parsearNumeroSeguro(evaluated.getStringValue());
            }
            return null;
        }
        if (type == CellType.NUMERIC) {
            return cell.getNumericCellValue();
        }
        if (type == CellType.STRING) {
            return parsearNumeroSeguro(cell.getStringCellValue());
        }
        return null;
    }

    private Double parsearNumeroSeguro(String raw) {
        if (raw == null) return null;
        String text = raw.trim().replace(",", ".");
        if (text.isEmpty()) return null;
        try {
            double valor = Double.parseDouble(text);
            return (Double.isNaN(valor) || Double.isInfinite(valor)) ? null : valor;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private boolean leerBooleano(Cell cell) {
        String valor = quitarAcentos(leerTexto(cell)).toLowerCase();
        return valor.equals("si") || valor.equals("true") || valor.equals("1") || valor.equals("s");
    }

    private String normalizarGenero(String raw) {
        String limpio = quitarAcentos(raw).toLowerCase().trim();
        if (limpio.isEmpty()) return "Otro";
        if (limpio.contains("mujer") || limpio.startsWith("f")) return "Femenino";
        if (limpio.contains("hombre") || limpio.startsWith("m") || limpio.startsWith("h")) return "Masculino";
        return "Otro";
    }

    private String quitarAcentos(String texto) {
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
    }
}