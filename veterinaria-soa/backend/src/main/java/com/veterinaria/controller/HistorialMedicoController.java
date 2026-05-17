package com.veterinaria.controller;

import com.veterinaria.model.HistorialMedico;
import com.veterinaria.service.HistorialMedicoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/historiales")
@RequiredArgsConstructor
public class HistorialMedicoController {

    private final HistorialMedicoService historialService;

    // GET /api/historiales?mascotaId=1
    @GetMapping
    public ResponseEntity<List<HistorialMedico>> listar(
            @RequestParam Long mascotaId) {
        return ResponseEntity.ok(historialService.listarPorMascota(mascotaId));
    }

    // GET /api/historiales/{id}
    @GetMapping("/{id}")
    public ResponseEntity<HistorialMedico> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(historialService.buscarPorId(id));
    }

    // POST /api/historiales
    @PostMapping
    public ResponseEntity<HistorialMedico> crear(
            @Valid @RequestBody HistorialMedico historial) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(historialService.guardar(historial));
    }

    // PUT /api/historiales/{id}
    @PutMapping("/{id}")
    public ResponseEntity<HistorialMedico> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody HistorialMedico historial) {
        return ResponseEntity.ok(historialService.actualizar(id, historial));
    }

    // DELETE /api/historiales/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        historialService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
