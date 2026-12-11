package com.felicidad.backend.controller;

import com.felicidad.backend.dto.RegistroDTO;
import com.felicidad.backend.dto.ResultadoAnalisisDTO;
import com.felicidad.backend.service.EstadisticaService;
import com.felicidad.backend.service.ExcelService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/analisis")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class AnalisisController {

    private final ExcelService excelService;
    private final EstadisticaService estadisticaService;

    @PostMapping
    public ResponseEntity<ResultadoAnalisisDTO> analizarExcel(@RequestParam("file") MultipartFile file) throws Exception {
        ExcelService.ExcelLeido excelLeido = excelService.leerExcelCompleto(file);
        ResultadoAnalisisDTO resultado = estadisticaService.analizar(excelLeido.registros(), excelLeido.nombresItems());
        return ResponseEntity.ok(resultado);
    }

    @PostMapping("/prueba")
    public ResponseEntity<List<RegistroDTO>> probarLectura(@RequestParam("file") MultipartFile file) throws Exception {
        return ResponseEntity.ok(excelService.leerYLimpiarExcel(file));
    }
}