package com.veterinaria.controller;

import com.veterinaria.model.Cita;
import com.veterinaria.model.Cita.EstadoCita;
import com.veterinaria.service.CitaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/citas")
@RequiredArgsConstructor
public class CitaController {

    private final CitaService citaService;

    // GET /api/citas
    // GET /api/citas?mascotaId=1
    // GET /api/citas?estado=PENDIENTE
    // GET /api/citas?inicio=2024-01-01T00:00:00&fin=2024-12-31T23:59:59
    @GetMapping
    public ResponseEntity<List<Cita>> listar(
            @RequestParam(required = false) Long mascotaId,
            @RequestParam(required = false) EstadoCita estado,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin) {

        List<Cita> citas;
        if (mascotaId != null) {
            citas = citaService.buscarPorMascota(mascotaId);
        } else if (estado != null) {
            citas = citaService.buscarPorEstado(estado);
        } else if (inicio != null && fin != null) {
            citas = citaService.buscarPorRangoFechas(inicio, fin);
        } else {
            citas = citaService.listarTodas();
        }
        return ResponseEntity.ok(citas);
    }

    // GET /api/citas/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Cita> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(citaService.buscarPorId(id));
    }

    // POST /api/citas
    @PostMapping
    public ResponseEntity<Cita> crear(@Valid @RequestBody Cita cita) {
        return ResponseEntity.status(HttpStatus.CREATED).body(citaService.guardar(cita));
    }

    // PUT /api/citas/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Cita> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody Cita cita) {
        return ResponseEntity.ok(citaService.actualizar(id, cita));
    }

    // PATCH /api/citas/{id}/estado
    @PatchMapping("/{id}/estado")
    public ResponseEntity<Cita> cambiarEstado(
            @PathVariable Long id,
            @RequestParam EstadoCita estado) {
        return ResponseEntity.ok(citaService.cambiarEstado(id, estado));
    }

    // DELETE /api/citas/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        citaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
