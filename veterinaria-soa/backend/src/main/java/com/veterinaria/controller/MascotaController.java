package com.veterinaria.controller;

import com.veterinaria.model.Mascota;
import com.veterinaria.service.MascotaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/mascotas")
@RequiredArgsConstructor
public class MascotaController {

    private final MascotaService mascotaService;

    // GET /api/mascotas
    // GET /api/mascotas?clienteId=1
    // GET /api/mascotas?nombre=Rex
    @GetMapping
    public ResponseEntity<List<Mascota>> listar(
            @RequestParam(required = false) Long clienteId,
            @RequestParam(required = false) String nombre) {
        List<Mascota> mascotas;
        if (clienteId != null) {
            mascotas = mascotaService.buscarPorCliente(clienteId);
        } else if (nombre != null && !nombre.isBlank()) {
            mascotas = mascotaService.buscarPorNombre(nombre);
        } else {
            mascotas = mascotaService.listarTodas();
        }
        return ResponseEntity.ok(mascotas);
    }

    // GET /api/mascotas/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Mascota> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(mascotaService.buscarPorId(id));
    }

    // POST /api/mascotas
    @PostMapping
    public ResponseEntity<Mascota> crear(@Valid @RequestBody Mascota mascota) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mascotaService.guardar(mascota));
    }

    // PUT /api/mascotas/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Mascota> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody Mascota mascota) {
        return ResponseEntity.ok(mascotaService.actualizar(id, mascota));
    }

    // DELETE /api/mascotas/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        mascotaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
