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
    private Double promedioNotas;
    private List<Double> items;   // Ítems 1 al 29
    private double totalFelicidad; // Promedio general de los ítems
    private double puntajeZ;       // Desviación estándar respecto a la media del grupo
    private double percentil;      // Percentil empírico (0-100) dentro del grupo
    private double puntajeZGrupoTrabajo;   // Z-score dentro de su subgrupo (Trabaja / No trabaja)
    private double percentilGrupoTrabajo;  // Percentil dentro de su subgrupo (Trabaja / No trabaja)
    private String clasificacion;  // "Por debajo del promedio", "En el promedio del grupo", "Por encima del promedio"
}
