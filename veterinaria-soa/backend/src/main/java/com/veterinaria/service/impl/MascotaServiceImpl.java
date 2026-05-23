package com.veterinaria.service.impl;

import com.veterinaria.model.Mascota;
import com.veterinaria.repository.MascotaRepository;
import com.veterinaria.service.ClienteService;
import com.veterinaria.service.MascotaService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MascotaServiceImpl implements MascotaService {

    private final MascotaRepository mascotaRepository;
    private final ClienteService clienteService;

    @Override
    @Transactional(readOnly = true)
    public List<Mascota> listarTodas() {
        return mascotaRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Mascota buscarPorId(Long id) {
        return mascotaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Mascota no encontrada con id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Mascota> buscarPorCliente(Long clienteId) {
        clienteService.buscarPorId(clienteId); // valida que el cliente exista
        return mascotaRepository.findByClienteId(clienteId);
    }

    @Override
    public Mascota guardar(Mascota mascota) {
        // Verifica que el cliente exista antes de asociar la mascota
        clienteService.buscarPorId(mascota.getCliente().getId());
        return mascotaRepository.save(mascota);
    }

    @Override
    public Mascota actualizar(Long id, Mascota datos) {
        Mascota existente = buscarPorId(id);
        existente.setNombre(datos.getNombre());
        existente.setEspecie(datos.getEspecie());
        existente.setRaza(datos.getRaza());
        existente.setFechaNacimiento(datos.getFechaNacimiento());
        existente.setSexo(datos.getSexo());
        existente.setPesoKg(datos.getPesoKg());
        return mascotaRepository.save(existente);
    }

    @Override
    public void eliminar(Long id) {
        buscarPorId(id);
        mascotaRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Mascota> buscarPorNombre(String nombre) {
        return mascotaRepository.findByNombreContainingIgnoreCase(nombre);
    }
}
