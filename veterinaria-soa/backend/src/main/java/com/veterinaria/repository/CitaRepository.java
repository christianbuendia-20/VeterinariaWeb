package com.veterinaria.repository;

import com.veterinaria.model.Cita;
import com.veterinaria.model.Cita.EstadoCita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CitaRepository extends JpaRepository<Cita, Long> {
    List<Cita> findByMascotaId(Long mascotaId);
    List<Cita> findByEstado(EstadoCita estado);
    List<Cita> findByFechaHoraBetween(LocalDateTime inicio, LocalDateTime fin);
}
