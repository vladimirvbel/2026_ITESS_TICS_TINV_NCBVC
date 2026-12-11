package com.felicidad.backend.controller;

import com.felicidad.backend.dto.RegistroDTO;
import com.felicidad.backend.service.ExcelService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/analisis")
@CrossOrigin(origins = "http://localhost:5173") // Permite que React se conecte después
@RequiredArgsConstructor
public class AnalisisController {

    private final ExcelService excelService;

    @PostMapping("/prueba")
    public ResponseEntity<List<RegistroDTO>> probarLectura(@RequestParam("file") MultipartFile file) throws Exception {
        List<RegistroDTO> registros = excelService.leerYLimpiarExcel(file);
        return ResponseEntity.ok(registros);
    }
}