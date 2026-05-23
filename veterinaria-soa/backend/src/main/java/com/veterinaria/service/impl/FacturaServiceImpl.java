package com.veterinaria.service.impl;

import com.veterinaria.model.Factura;
import com.veterinaria.model.Factura.EstadoPago;
import com.veterinaria.repository.FacturaRepository;
import com.veterinaria.service.ClienteService;
import com.veterinaria.service.FacturaService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FacturaServiceImpl implements FacturaService {

    private static final BigDecimal IGV_RATE = new BigDecimal("0.18");

    private final FacturaRepository facturaRepository;
    private final ClienteService clienteService;

    @Override
    @Transactional(readOnly = true)
    public List<Factura> listarTodas() {
        return facturaRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Factura buscarPorId(Long id) {
        return facturaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Factura no encontrada con id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Factura> buscarPorCliente(Long clienteId) {
        clienteService.buscarPorId(clienteId);
        return facturaRepository.findByClienteId(clienteId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Factura> buscarPorEstado(EstadoPago estado) {
        return facturaRepository.findByEstado(estado);
    }

    @Override
    public Factura guardar(Factura factura) {
        clienteService.buscarPorId(factura.getCliente().getId());

        // Calcular IGV y total automáticamente
        BigDecimal igv = factura.getSubtotal().multiply(IGV_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = factura.getSubtotal().add(igv).setScale(2, RoundingMode.HALF_UP);
        factura.setIgv(igv);
        factura.setTotal(total);
        factura.setEstado(EstadoPago.PENDIENTE);

        // Generar número de factura
        long count = facturaRepository.count() + 1;
        factura.setNumero(String.format("FAC-%04d", count));

        return facturaRepository.save(factura);
    }

    @Override
    public Factura cambiarEstado(Long id, EstadoPago estado) {
        Factura factura = buscarPorId(id);
        factura.setEstado(estado);
        return facturaRepository.save(factura);
    }

    @Override
    public void eliminar(Long id) {
        buscarPorId(id);
        facturaRepository.deleteById(id);
    }
}
