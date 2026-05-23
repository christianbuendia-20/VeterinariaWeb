package com.veterinaria.service;

import com.veterinaria.model.Cita;
import com.veterinaria.model.Cita.EstadoCita;
import java.time.LocalDateTime;
import java.util.List;

public interface CitaService {
    List<Cita> listarTodas();
    Cita buscarPorId(Long id);
    List<Cita> buscarPorMascota(Long mascotaId);
    List<Cita> buscarPorEstado(EstadoCita estado);
    List<Cita> buscarPorRangoFechas(LocalDateTime inicio, LocalDateTime fin);
    Cita guardar(Cita cita);
    Cita actualizar(Long id, Cita cita);
    Cita cambiarEstado(Long id, EstadoCita nuevoEstado);
    void eliminar(Long id);
}
