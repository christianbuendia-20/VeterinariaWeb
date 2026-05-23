package com.veterinaria.service;

import com.veterinaria.model.HistorialMedico;
import java.util.List;

public interface HistorialMedicoService {
    List<HistorialMedico> listarPorMascota(Long mascotaId);
    HistorialMedico buscarPorId(Long id);
    HistorialMedico guardar(HistorialMedico historial);
    HistorialMedico actualizar(Long id, HistorialMedico historial);
    void eliminar(Long id);
}
