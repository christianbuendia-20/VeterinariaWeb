package com.veterinaria.service;

import com.veterinaria.model.Mascota;
import java.util.List;

public interface MascotaService {
    List<Mascota> listarTodas();
    Mascota buscarPorId(Long id);
    List<Mascota> buscarPorCliente(Long clienteId);
    Mascota guardar(Mascota mascota);
    Mascota actualizar(Long id, Mascota mascota);
    void eliminar(Long id);
    List<Mascota> buscarPorNombre(String nombre);
}
