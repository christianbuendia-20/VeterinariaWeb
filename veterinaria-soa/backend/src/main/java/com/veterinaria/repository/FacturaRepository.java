package com.veterinaria.repository;

import com.veterinaria.model.Factura;
import com.veterinaria.model.Factura.EstadoPago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FacturaRepository extends JpaRepository<Factura, Long> {
    List<Factura> findByClienteId(Long clienteId);
    List<Factura> findByEstado(EstadoPago estado);
}
