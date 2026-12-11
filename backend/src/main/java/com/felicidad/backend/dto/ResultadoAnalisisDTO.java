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
public class ResultadoAnalisisDTO {
    private int totalRegistros;
    private EstadisticaDescriptiva felicidad;
    private EstadisticaDescriptiva edad;
    private EstadisticaDescriptiva promedioNotas;
    private List<CorrelacionDTO> correlaciones;
    private List<GrupoEstadisticaDTO> porTrabajo;
    private List<GrupoEstadisticaDTO> porBeca;
    private List<GrupoEstadisticaDTO> porGenero;
    private List<ItemEstadisticaDTO> analisisItems;
    private List<PuntoCurvaDTO> curvaDistribucion;
    private List<BinHistogramaDTO> histogramaFelicidad;
    private ConfiabilidadDTO confiabilidad;
    private List<ComparativaHipotesisDTO> pruebasHipotesis;
    private ResumenProtocoloDTO resumenProtocolo;
    private List<RegistroDTO> registros; // Para gráficas de dispersión y elegirte en "Yo vs Grupo"

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class EstadisticaDescriptiva {
        private int cantidad;
        private double media;
        private double varianza;
        private double desviacionEstandar;
        private double coeficienteVariacion;
        private double mediana;
        private double q1;
        private double q3;
        private double rangoIntercuartil;
        private double min;
        private double max;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CorrelacionDTO {
        private String variable;
        private double covarianza;
        private double pearsonR;
        private double rCuadrado;
        private double pendiente;
        private double intercepto;
        private String interpretacion;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class GrupoEstadisticaDTO {
        private String etiqueta;
        private int cantidad;
        private double mediaFelicidad;
        private double varianzaFelicidad;
        private double desviacionEstandar;
        private double cvFelicidad;
        private double medianaFelicidad;
        private double q1Felicidad;
        private double q3Felicidad;
        private double minFelicidad;
        private double maxFelicidad;
        private List<PuntoCurvaDTO> curvaDistribucion;
        private List<BinHistogramaDTO> histograma;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ItemEstadisticaDTO {
        private int numeroItem;
        private String nombreItem;
        private double media;
        private double desviacionEstandar;
        private double correlacionConTotal;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PuntoCurvaDTO {
        private double x;
        private double y;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class BinHistogramaDTO {
        private String rango;
        private double inicio;
        private double fin;
        private double centro;
        private int frecuencia;
        private double porcentaje;
        private double frecuenciaNormalEsperada;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ConfiabilidadDTO {
        private double alfaCronbach;
        private int numItems;
        private int registrosCompletos;
        private String interpretacion;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ComparativaHipotesisDTO {
        private String comparativa;
        private String grupoA;
        private String grupoB;
        private double mediaA;
        private double mediaB;
        private double diferenciaMedias;
        private double estadisticoT;
        private double gradosLibertad;
        private double pValor;
        private boolean estadisticamenteSignificativo;
        private double dCohen;
        private String tamanoEfecto;
        private String conclusion;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ResumenProtocoloDTO {
        private String factorPrincipal;
        private double correlacionPrincipal;
        private int cantidadTrabajan;
        private int cantidadNoTrabajan;
        private int cantidadConBeca;
        private int cantidadSinBeca;
        private String conclusionGrupo;
    }
}