// ============================================================
//  Tipos de dominio — Sistema Veterinaria SOA
// ============================================================

export interface Cliente {
  id?: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
  direccion?: string;
  fechaRegistro?: string;
}

export interface Mascota {
  id?: number;
  nombre: string;
  especie: string;
  raza?: string;
  fechaNacimiento?: string;
  sexo?: 'M' | 'F';
  pesoKg?: number;
  cliente: { id: number };
}

export type EstadoCita = 'PENDIENTE' | 'CONFIRMADA' | 'COMPLETADA' | 'CANCELADA';

export interface Cita {
  id?: number;
  fechaHora: string;
  motivo: string;
  estado?: EstadoCita;
  observaciones?: string;
  mascota: { id: number };
}

export interface HistorialMedico {
  id?: number;
  fecha: string;
  diagnostico: string;
  tratamiento?: string;
  medicamentos?: string;
  proximaVisita?: string;
  pesoConsulta?: number;
  notas?: string;
  mascota: { id: number };
}

export type EstadoPago = 'PENDIENTE' | 'PAGADA' | 'ANULADA';

export interface Factura {
  id?: number;
  numero?: string;
  fechaEmision?: string;
  subtotal: number;
  igv?: number;
  total?: number;
  estado?: EstadoPago;
  cliente: { id: number };
  cita?: { id: number };
}

// Respuesta de error de la API
export interface ApiError {
  timestamp: string;
  status: number;
  mensaje?: string;
  errores?: Record<string, string>;
}
