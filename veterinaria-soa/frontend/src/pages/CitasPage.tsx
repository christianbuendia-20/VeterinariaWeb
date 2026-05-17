import React, { useEffect, useState } from 'react';
import { Cita, EstadoCita, Mascota } from '../types';
import { citaService, mascotaService } from '../services';

const EMPTY_CITA: Cita = {
  fechaHora: '', motivo: '', observaciones: '', mascota: { id: 0 }
};

const ESTADOS: EstadoCita[] = ['PENDIENTE', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA'];

const badgeClass = (estado: EstadoCita) => ({
  PENDIENTE: 'badge badge-pendiente',
  CONFIRMADA: 'badge badge-confirmada',
  COMPLETADA: 'badge badge-completada',
  CANCELADA: 'badge badge-cancelada',
}[estado]);

const CitasPage: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState<Cita | null>(null);
  const [form, setForm] = useState<Cita>(EMPTY_CITA);
  const [filtroEstado, setFiltroEstado] = useState<EstadoCita | ''>('');
  const [error, setError] = useState('');

  const cargar = async (estado?: EstadoCita) => {
    setLoading(true);
    try {
      const { data } = await citaService.listar(estado ? { estado } : {});
      setCitas(data);
    } catch {
      setError('No se pudieron cargar las citas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
    mascotaService.listar().then(r => setMascotas(r.data));
  }, []);

  const abrirCrear = () => { setEditando(null); setForm(EMPTY_CITA); setShowModal(true); };
  const abrirEditar = (c: Cita) => { setEditando(c); setForm({ ...c }); setShowModal(true); };
  const cerrarModal = () => { setShowModal(false); setError(''); };

  const guardar = async () => {
    if (!form.mascota.id) { setError('Selecciona una mascota.'); return; }
    try {
      if (editando?.id) {
        await citaService.actualizar(editando.id, form);
      } else {
        await citaService.crear(form);
      }
      cerrarModal();
      cargar(filtroEstado || undefined);
    } catch (err: any) {
      setError(err.response?.data?.mensaje || 'Error al guardar.');
    }
  };

  const cambiarEstado = async (id: number, estado: EstadoCita) => {
    try {
      await citaService.cambiarEstado(id, estado);
      cargar(filtroEstado || undefined);
    } catch { alert('No se pudo cambiar el estado.'); }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar esta cita?')) return;
    try { await citaService.eliminar(id); cargar(); }
    catch { alert('No se pudo eliminar la cita.'); }
  };

  const nombreMascota = (id: number) => {
    const m = mascotas.find(x => x.id === id);
    return m ? m.nombre : `ID ${id}`;
  };

  const formatFecha = (iso: string) =>
    new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Citas / Turnos</h1>
        <button className="btn btn-primary" onClick={abrirCrear}>+ Nueva cita</button>
      </div>

      <div className="search-bar">
        <select
          value={filtroEstado}
          onChange={e => { setFiltroEstado(e.target.value as EstadoCita | ''); cargar((e.target.value as EstadoCita) || undefined); }}
          style={{ padding: '0.55rem 0.8rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.92rem' }}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <div className="loading">Cargando...</div>
        : citas.length === 0 ? <div className="empty-state">No hay citas registradas.</div>
        : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Mascota</th><th>Fecha / Hora</th>
                  <th>Motivo</th><th>Estado</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citas.map(c => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{nombreMascota(c.mascota.id)}</td>
                    <td>{formatFecha(c.fechaHora)}</td>
                    <td>{c.motivo}</td>
                    <td><span className={badgeClass(c.estado!)}>{c.estado}</span></td>
                    <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button className="btn btn-warning btn-sm" onClick={() => abrirEditar(c)}>Editar</button>
                      <select
                        className="btn btn-secondary btn-sm"
                        value={c.estado}
                        onChange={e => cambiarEstado(c.id!, e.target.value as EstadoCita)}
                        style={{ cursor: 'pointer' }}
                      >
                        {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button className="btn btn-danger btn-sm" onClick={() => eliminar(c.id!)}>Eliminar</button>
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
            <h2 className="modal-title">{editando ? 'Editar cita' : 'Nueva cita'}</h2>
            {error && <p style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            <div className="form-group">
              <label>Mascota *</label>
              <select value={form.mascota.id || ''} onChange={e => setForm({ ...form, mascota: { id: Number(e.target.value) } })}>
                <option value="">Seleccionar mascota</option>
                {mascotas.map(m => <option key={m.id} value={m.id}>{m.nombre} ({m.especie})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Fecha y hora *</label>
              <input type="datetime-local" value={form.fechaHora} onChange={e => setForm({ ...form, fechaHora: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Motivo *</label>
              <input value={form.motivo} onChange={e => setForm({ ...form, motivo: e.target.value })} placeholder="Ej: Control anual, vacunación..." />
            </div>
            <div className="form-group">
              <label>Observaciones</label>
              <textarea rows={3} value={form.observaciones || ''} onChange={e => setForm({ ...form, observaciones: e.target.value })} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={cerrarModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardar}>{editando ? 'Actualizar' : 'Crear'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CitasPage;
