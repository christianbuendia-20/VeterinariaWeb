import React, { useEffect, useState } from 'react';
import { Factura, EstadoPago, Cliente } from '../types';
import { facturaService, clienteService } from '../services';

const EMPTY_FACTURA: Factura = {
  subtotal: 0, cliente: { id: 0 }
};

const ESTADOS: EstadoPago[] = ['PENDIENTE', 'PAGADA', 'ANULADA'];

const badgeClass = (estado: EstadoPago) => ({
  PENDIENTE: 'badge badge-pendiente',
  PAGADA: 'badge badge-pagada',
  ANULADA: 'badge badge-anulada',
}[estado]);

const FacturasPage: React.FC = () => {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Factura>(EMPTY_FACTURA);
  const [filtroCliente, setFiltroCliente] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<EstadoPago | ''>('');
  const [error, setError] = useState('');

  // Cálculos en tiempo real
  const subtotal = Number(form.subtotal) || 0;
  const igv = +(subtotal * 0.18).toFixed(2);
  const total = +(subtotal + igv).toFixed(2);

  const cargar = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filtroCliente) params.clienteId = Number(filtroCliente);
      if (filtroEstado) params.estado = filtroEstado;
      const { data } = await facturaService.listar(params);
      setFacturas(data);
    } catch {
      setError('Error al cargar facturas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
    clienteService.listar().then(r => setClientes(r.data));
  }, []);

  // Re-cargar al cambiar filtros
  useEffect(() => { cargar(); }, [filtroCliente, filtroEstado]);

  const abrirCrear = () => { setForm(EMPTY_FACTURA); setShowModal(true); };
  const cerrarModal = () => { setShowModal(false); setError(''); };

  const guardar = async () => {
    if (!form.cliente.id || subtotal <= 0) {
      setError('Selecciona un cliente e ingresa un subtotal válido.');
      return;
    }
    try {
      await facturaService.crear(form);
      cerrarModal();
      cargar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || 'Error al guardar la factura.');
    }
  };

  const cambiarEstado = async (id: number, estado: EstadoPago) => {
    try { await facturaService.cambiarEstado(id, estado); cargar(); }
    catch { alert('No se pudo cambiar el estado.'); }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar esta factura?')) return;
    try { await facturaService.eliminar(id); cargar(); }
    catch { alert('No se pudo eliminar la factura.'); }
  };

  const nombreCliente = (clienteId: number) => {
    const c = clientes.find(x => x.id === clienteId);
    return c ? `${c.nombre} ${c.apellido}` : `ID ${clienteId}`;
  };

  const formatSoles = (n?: number) =>
    n != null ? `S/ ${n.toFixed(2)}` : '—';

  const formatFecha = (iso?: string) =>
    iso ? new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }) : '—';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Facturación</h1>
        <button className="btn btn-primary" onClick={abrirCrear}>+ Nueva factura</button>
      </div>

      <div className="search-bar">
        <select
          value={filtroCliente}
          onChange={e => setFiltroCliente(e.target.value)}
          style={{ padding: '0.55rem 0.8rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.92rem' }}
        >
          <option value="">Todos los clientes</option>
          {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
        </select>
        <select
          value={filtroEstado}
          onChange={e => setFiltroEstado(e.target.value as EstadoPago | '')}
          style={{ padding: '0.55rem 0.8rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.92rem' }}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <div className="loading">Cargando...</div>
        : facturas.length === 0 ? <div className="empty-state">No hay facturas registradas.</div>
        : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>N°</th><th>Cliente</th><th>Fecha</th>
                  <th>Subtotal</th><th>IGV (18%)</th><th>Total</th>
                  <th>Estado</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {facturas.map(f => (
                  <tr key={f.id}>
                    <td>{f.numero || `#${f.id}`}</td>
                    <td>{nombreCliente(f.cliente.id)}</td>
                    <td>{formatFecha(f.fechaEmision)}</td>
                    <td>{formatSoles(f.subtotal)}</td>
                    <td>{formatSoles(f.igv)}</td>
                    <td style={{ fontWeight: 600 }}>{formatSoles(f.total)}</td>
                    <td><span className={badgeClass(f.estado!)}>{f.estado}</span></td>
                    <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <select
                        className="btn btn-secondary btn-sm"
                        value={f.estado}
                        onChange={e => cambiarEstado(f.id!, e.target.value as EstadoPago)}
                        style={{ cursor: 'pointer' }}
                      >
                        {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button className="btn btn-danger btn-sm" onClick={() => eliminar(f.id!)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2 className="modal-title">Nueva factura</h2>
            {error && <p style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            <div className="form-group">
              <label>Cliente *</label>
              <select value={form.cliente.id || ''} onChange={e => setForm({ ...form, cliente: { id: Number(e.target.value) } })}>
                <option value="">Seleccionar cliente</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Subtotal (S/) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.subtotal || ''}
                onChange={e => setForm({ ...form, subtotal: Number(e.target.value) })}
              />
            </div>
            {/* Preview de cálculo */}
            {subtotal > 0 && (
              <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '0.9rem 1rem', marginBottom: '1rem', fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span>Subtotal:</span> <span>S/ {subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', color: '#666' }}>
                  <span>IGV (18%):</span> <span>S/ {igv.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px solid #dee2e6', paddingTop: '0.4rem' }}>
                  <span>Total:</span> <span>S/ {total.toFixed(2)}</span>
                </div>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={cerrarModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardar}>Emitir factura</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacturasPage;
