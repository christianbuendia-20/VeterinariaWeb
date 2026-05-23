package com.veterinaria.service;

import com.veterinaria.model.Factura;
import com.veterinaria.model.Factura.EstadoPago;
import java.util.List;

public interface FacturaService {
    List<Factura> listarTodas();
    Factura buscarPorId(Long id);
    List<Factura> buscarPorCliente(Long clienteId);
    List<Factura> buscarPorEstado(EstadoPago estado);
    Factura guardar(Factura factura);
    Factura cambiarEstado(Long id, EstadoPago estado);
    void eliminar(Long id);
}
