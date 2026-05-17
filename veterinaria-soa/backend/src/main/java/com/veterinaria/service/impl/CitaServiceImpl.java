package com.veterinaria.service.impl;

import com.veterinaria.model.Cita;
import com.veterinaria.model.Cita.EstadoCita;
import com.veterinaria.repository.CitaRepository;
import com.veterinaria.service.CitaService;
import com.veterinaria.service.MascotaService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CitaServiceImpl implements CitaService {

    private final CitaRepository citaRepository;
    private final MascotaService mascotaService;

    @Override
    @Transactional(readOnly = true)
    public List<Cita> listarTodas() {
        return citaRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Cita buscarPorId(Long id) {
        return citaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Cita no encontrada con id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cita> buscarPorMascota(Long mascotaId) {
        mascotaService.buscarPorId(mascotaId);
        return citaRepository.findByMascotaId(mascotaId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cita> buscarPorEstado(EstadoCita estado) {
        return citaRepository.findByEstado(estado);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cita> buscarPorRangoFechas(LocalDateTime inicio, LocalDateTime fin) {
        return citaRepository.findByFechaHoraBetween(inicio, fin);
    }

    @Override
    public Cita guardar(Cita cita) {
        mascotaService.buscarPorId(cita.getMascota().getId());
        cita.setEstado(EstadoCita.PENDIENTE);
        return citaRepository.save(cita);
    }

    @Override
    public Cita actualizar(Long id, Cita datos) {
        Cita existente = buscarPorId(id);
        existente.setFechaHora(datos.getFechaHora());
        existente.setMotivo(datos.getMotivo());
        existente.setObservaciones(datos.getObservaciones());
        return citaRepository.save(existente);
    }

    @Override
    public Cita cambiarEstado(Long id, EstadoCita nuevoEstado) {
        Cita cita = buscarPorId(id);
        cita.setEstado(nuevoEstado);
        return citaRepository.save(cita);
    }

    @Override
    public void eliminar(Long id) {
        buscarPorId(id);
        citaRepository.deleteById(id);
    }
}
