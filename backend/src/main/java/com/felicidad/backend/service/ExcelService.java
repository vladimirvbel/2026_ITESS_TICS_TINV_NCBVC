package com.felicidad.backend.service;

import com.felicidad.backend.dto.RegistroDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;

@Service
public class ExcelService {

    public List<RegistroDTO> leerYLimpiarExcel(MultipartFile file) throws Exception {
        List<RegistroDTO> registros = new ArrayList<>();

        try (InputStream is = file.getInputStream();
             Workbook workbook = new XSSFWorkbook(is)) {

            Sheet sheet = workbook.getSheetAt(0);
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();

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
                    int edad = (int) Math.round(leerNumero(row.getCell(3), evaluator)); // Col D
                    boolean trabaja = leerBooleano(row.getCell(4));                 // Col E
                    // Col F (índice 5) está vacía, la saltamos
                    boolean beca = leerBooleano(row.getCell(6));                    // Col G
                    double promedioNotas = leerNumero(row.getCell(7), evaluator);   // Col H

                    // Leer ítems 1 al 29 (columnas I=8 hasta AK=36 inclusive)
                    List<Double> items = new ArrayList<>();
                    double sumaItems = 0;
                    for (int col = 8; col <= 36; col++) {
                        double valorItem = leerNumero(row.getCell(col), evaluator);
                        items.add(valorItem);
                        sumaItems += valorItem;
                    }

                    // Leer columna 37 (Total); si viene vacía o desplazada, la calculamos nosotros
                    double total = leerNumero(row.getCell(37), evaluator);
                    if (total == 0 && !items.isEmpty()) {
                        total = sumaItems / items.size();
                    }

                    // Filtro básico de limpieza: descartar registros sin edad o sin respuestas
                    if (edad > 0 && total > 0) {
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
                    // Si una fila tiene basura o formato roto, la omitimos sin tumbar el proceso
                    System.err.println("Fila " + (i + 1) + " omitida por formato inválido: " + e.getMessage());
                }
            }
        }
        return registros;
    }

    private boolean esFilaVacia(Row row) {
        Cell celdaEdad = row.getCell(3);
        Cell celdaNombre = row.getCell(1);
        return (celdaEdad == null || celdaEdad.getCellType() == CellType.BLANK)
                && (celdaNombre == null || celdaNombre.getCellType() == CellType.BLANK);
    }

    private String leerTexto(Cell cell) {
        if (cell == null) return "";
        DataFormatter formatter = new DataFormatter();
        return formatter.formatCellValue(cell).trim();
    }

    private double leerNumero(Cell cell, FormulaEvaluator evaluator) {
        if (cell == null) return 0.0;
        CellType type = cell.getCellType();
        if (type == CellType.FORMULA) {
            CellValue evaluated = evaluator.evaluate(cell);
            return evaluated != null && evaluated.getCellType() == CellType.NUMERIC
                    ? evaluated.getNumberValue() : 0.0;
        }
        if (type == CellType.NUMERIC) {
            return cell.getNumericCellValue();
        }
        if (type == CellType.STRING) {
            String text = cell.getStringCellValue().trim().replace(",", ".");
            return text.isEmpty() ? 0.0 : Double.parseDouble(text);
        }
        return 0.0;
    }

    private boolean leerBooleano(Cell cell) {
        String valor = quitarAcentos(leerTexto(cell)).toLowerCase();
        return valor.equals("si") || valor.equals("true") || valor.equals("1") || valor.equals("s");
    }

    private String normalizarGenero(String raw) {
        String limpio = quitarAcentos(raw).toLowerCase();
        if (limpio.startsWith("m") || limpio.startsWith("h")) return "Masculino";
        if (limpio.startsWith("f")) return "Femenino";
        return "Otro";
    }

    private String quitarAcentos(String texto) {
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
    }
}