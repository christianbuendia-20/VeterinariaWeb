import api from './api';
import { Cliente, Mascota, Cita, EstadoCita, HistorialMedico, Factura, EstadoPago } from '../types';

// ============================================================
//  Servicio: Clientes
// ============================================================
export const clienteService = {
  listar: (nombre?: string) =>
    api.get<Cliente[]>('/clientes', { params: nombre ? { nombre } : {} }),
  obtener: (id: number) =>
    api.get<Cliente>(`/clientes/${id}`),
  crear: (cliente: Cliente) =>
    api.post<Cliente>('/clientes', cliente),
  actualizar: (id: number, cliente: Cliente) =>
    api.put<Cliente>(`/clientes/${id}`, cliente),
  eliminar: (id: number) =>
    api.delete(`/clientes/${id}`),
};

// ============================================================
//  Servicio: Mascotas
// ============================================================
export const mascotaService = {
  listar: (params?: { clienteId?: number; nombre?: string }) =>
    api.get<Mascota[]>('/mascotas', { params }),
  obtener: (id: number) =>
    api.get<Mascota>(`/mascotas/${id}`),
  crear: (mascota: Mascota) =>
    api.post<Mascota>('/mascotas', mascota),
  actualizar: (id: number, mascota: Mascota) =>
    api.put<Mascota>(`/mascotas/${id}`, mascota),
  eliminar: (id: number) =>
    api.delete(`/mascotas/${id}`),
};

// ============================================================
//  Servicio: Citas
// ============================================================
export const citaService = {
  listar: (params?: { mascotaId?: number; estado?: EstadoCita }) =>
    api.get<Cita[]>('/citas', { params }),
  obtener: (id: number) =>
    api.get<Cita>(`/citas/${id}`),
  crear: (cita: Cita) =>
    api.post<Cita>('/citas', cita),
  actualizar: (id: number, cita: Cita) =>
    api.put<Cita>(`/citas/${id}`, cita),
  cambiarEstado: (id: number, estado: EstadoCita) =>
    api.patch<Cita>(`/citas/${id}/estado`, null, { params: { estado } }),
  eliminar: (id: number) =>
    api.delete(`/citas/${id}`),
};

// ============================================================
//  Servicio: Historial Médico
// ============================================================
export const historialService = {
  listarPorMascota: (mascotaId: number) =>
    api.get<HistorialMedico[]>('/historiales', { params: { mascotaId } }),
  obtener: (id: number) =>
    api.get<HistorialMedico>(`/historiales/${id}`),
  crear: (historial: HistorialMedico) =>
    api.post<HistorialMedico>('/historiales', historial),
  actualizar: (id: number, historial: HistorialMedico) =>
    api.put<HistorialMedico>(`/historiales/${id}`, historial),
  eliminar: (id: number) =>
    api.delete(`/historiales/${id}`),
};

// ============================================================
//  Servicio: Facturas
// ============================================================
export const facturaService = {
  listar: (params?: { clienteId?: number; estado?: EstadoPago }) =>
    api.get<Factura[]>('/facturas', { params }),
  obtener: (id: number) =>
    api.get<Factura>(`/facturas/${id}`),
  crear: (factura: Factura) =>
    api.post<Factura>('/facturas', factura),
  cambiarEstado: (id: number, estado: EstadoPago) =>
    api.patch<Factura>(`/facturas/${id}/estado`, null, { params: { estado } }),
  eliminar: (id: number) =>
    api.delete(`/facturas/${id}`),
};
