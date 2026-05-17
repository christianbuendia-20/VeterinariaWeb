package com.veterinaria.controller;

import com.veterinaria.model.Factura;
import com.veterinaria.model.Factura.EstadoPago;
import com.veterinaria.service.FacturaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/facturas")
@RequiredArgsConstructor
public class FacturaController {

    private final FacturaService facturaService;

    // GET /api/facturas
    // GET /api/facturas?clienteId=1
    // GET /api/facturas?estado=PENDIENTE
    @GetMapping
    public ResponseEntity<List<Factura>> listar(
            @RequestParam(required = false) Long clienteId,
            @RequestParam(required = false) EstadoPago estado) {
        List<Factura> facturas;
        if (clienteId != null) {
            facturas = facturaService.buscarPorCliente(clienteId);
        } else if (estado != null) {
            facturas = facturaService.buscarPorEstado(estado);
        } else {
            facturas = facturaService.listarTodas();
        }
        return ResponseEntity.ok(facturas);
    }

    // GET /api/facturas/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Factura> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(facturaService.buscarPorId(id));
    }

    // POST /api/facturas
    @PostMapping
    public ResponseEntity<Factura> crear(@Valid @RequestBody Factura factura) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(facturaService.guardar(factura));
    }

    // PATCH /api/facturas/{id}/estado
    @PatchMapping("/{id}/estado")
    public ResponseEntity<Factura> cambiarEstado(
            @PathVariable Long id,
            @RequestParam EstadoPago estado) {
        return ResponseEntity.ok(facturaService.cambiarEstado(id, estado));
    }

    // DELETE /api/facturas/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        facturaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
