package com.felicidad.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class RegistroDTO {
    private String numeroControl; // Solo para identificarme en "Yo vs Grupo"
    private String nombre;        // Solo para identificarme en "Yo vs Grupo"
    private String genero;        // "Masculino" / "Femenino"
    private int edad;
    private boolean trabaja;      // Sí -> true, No -> false
    private boolean beca;         // Sí -> true, No -> false
    private double promedioNotas;
    private List<Double> items;   // Ítems 1 al 29
    private double totalFelicidad; // Promedio general de los ítems
}
