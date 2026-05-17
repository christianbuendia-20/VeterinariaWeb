package com.veterinaria.service.impl;

import com.veterinaria.model.HistorialMedico;
import com.veterinaria.repository.HistorialMedicoRepository;
import com.veterinaria.service.HistorialMedicoService;
import com.veterinaria.service.MascotaService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class HistorialMedicoServiceImpl implements HistorialMedicoService {

    private final HistorialMedicoRepository historialRepository;
    private final MascotaService mascotaService;

    @Override
    @Transactional(readOnly = true)
    public List<HistorialMedico> listarPorMascota(Long mascotaId) {
        mascotaService.buscarPorId(mascotaId);
        return historialRepository.findByMascotaIdOrderByFechaDesc(mascotaId);
    }

    @Override
    @Transactional(readOnly = true)
    public HistorialMedico buscarPorId(Long id) {
        return historialRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Historial no encontrado con id: " + id));
    }

    @Override
    public HistorialMedico guardar(HistorialMedico historial) {
        mascotaService.buscarPorId(historial.getMascota().getId());
        return historialRepository.save(historial);
    }

    @Override
    public HistorialMedico actualizar(Long id, HistorialMedico datos) {
        HistorialMedico existente = buscarPorId(id);
        existente.setFecha(datos.getFecha());
        existente.setDiagnostico(datos.getDiagnostico());
        existente.setTratamiento(datos.getTratamiento());
        existente.setMedicamentos(datos.getMedicamentos());
        existente.setProximaVisita(datos.getProximaVisita());
        existente.setPesoConsulta(datos.getPesoConsulta());
        existente.setNotas(datos.getNotas());
        return historialRepository.save(existente);
    }

    @Override
    public void eliminar(Long id) {
        buscarPorId(id);
        historialRepository.deleteById(id);
    }
}
