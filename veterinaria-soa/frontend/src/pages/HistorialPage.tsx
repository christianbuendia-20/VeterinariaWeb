import React, { useEffect, useState } from 'react';
import { HistorialMedico, Mascota } from '../types';
import { historialService, mascotaService } from '../services';

const EMPTY_HISTORIAL: HistorialMedico = {
  fecha: '', diagnostico: '', tratamiento: '', medicamentos: '',
  proximaVisita: '', pesoConsulta: undefined, notas: '',
  mascota: { id: 0 }
};

const HistorialPage: React.FC = () => {
  const [historiales, setHistoriales] = useState<HistorialMedico[]>([]);
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState<HistorialMedico | null>(null);
  const [form, setForm] = useState<HistorialMedico>(EMPTY_HISTORIAL);
  const [error, setError] = useState('');

  useEffect(() => {
    mascotaService.listar().then(r => setMascotas(r.data));
  }, []);

  const cargar = async (mascotaId: number) => {
    if (!mascotaId) return;
    setLoading(true);
    try {
      const { data } = await historialService.listarPorMascota(mascotaId);
      setHistoriales(data);
    } catch {
      setError('Error al cargar el historial.');
    } finally {
      setLoading(false);
    }
  };

  const seleccionarMascota = (id: number) => {
    setMascotaSeleccionada(id);
    cargar(id);
  };

  const abrirCrear = () => {
    setEditando(null);
    setForm({ ...EMPTY_HISTORIAL, mascota: { id: mascotaSeleccionada } });
    setShowModal(true);
  };

  const abrirEditar = (h: HistorialMedico) => { setEditando(h); setForm({ ...h }); setShowModal(true); };
  const cerrarModal = () => { setShowModal(false); setError(''); };

  const guardar = async () => {
    if (!form.fecha || !form.diagnostico) { setError('Fecha y diagnóstico son obligatorios.'); return; }
    try {
      if (editando?.id) {
        await historialService.actualizar(editando.id, form);
      } else {
        await historialService.crear(form);
      }
      cerrarModal();
      cargar(mascotaSeleccionada);
    } catch (err: any) {
      setError(err.response?.data?.mensaje || 'Error al guardar.');
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar este registro?')) return;
    try { await historialService.eliminar(id); cargar(mascotaSeleccionada); }
    catch { alert('No se pudo eliminar el registro.'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Historial Médico</h1>
        {mascotaSeleccionada > 0 && (
          <button className="btn btn-primary" onClick={abrirCrear}>+ Nuevo registro</button>
        )}
      </div>

      <div className="search-bar">
        <select
          value={mascotaSeleccionada || ''}
          onChange={e => seleccionarMascota(Number(e.target.value))}
          style={{ padding: '0.55rem 0.8rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.92rem', minWidth: '220px' }}
        >
          <option value="">Seleccionar mascota</option>
          {mascotas.map(m => <option key={m.id} value={m.id}>{m.nombre} — {m.especie}</option>)}
        </select>
      </div>

      {!mascotaSeleccionada ? (
        <div className="empty-state">Selecciona una mascota para ver su historial médico.</div>
      ) : loading ? (
        <div className="loading">Cargando historial...</div>
      ) : historiales.length === 0 ? (
        <div className="empty-state">Esta mascota no tiene registros médicos aún.</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Fecha</th><th>Diagnóstico</th><th>Tratamiento</th>
                <th>Medicamentos</th><th>Peso consulta</th><th>Próxima visita</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {historiales.map(h => (
                <tr key={h.id}>
                  <td>{h.fecha}</td>
                  <td>{h.diagnostico}</td>
                  <td>{h.tratamiento || '—'}</td>
                  <td>{h.medicamentos || '—'}</td>
                  <td>{h.pesoConsulta ? `${h.pesoConsulta} kg` : '—'}</td>
                  <td>{h.proximaVisita || '—'}</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button className="btn btn-warning btn-sm" onClick={() => abrirEditar(h)}>Editar</button>
                    <button className="btn btn-danger btn-sm" onClick={() => eliminar(h.id!)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: '560px' }}>
            <h2 className="modal-title">{editando ? 'Editar registro' : 'Nuevo registro médico'}</h2>
            {error && <p style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Fecha *</label>
                <input type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Peso en consulta (kg)</label>
                <input type="number" step="0.1" value={form.pesoConsulta || ''} onChange={e => setForm({ ...form, pesoConsulta: Number(e.target.value) })} />
              </div>
            </div>
            <div className="form-group">
              <label>Diagnóstico *</label>
              <input value={form.diagnostico} onChange={e => setForm({ ...form, diagnostico: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Tratamiento</label>
              <textarea rows={2} value={form.tratamiento || ''} onChange={e => setForm({ ...form, tratamiento: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Medicamentos</label>
              <input value={form.medicamentos || ''} onChange={e => setForm({ ...form, medicamentos: e.target.value })} placeholder="Ej: Amoxicilina 250mg cada 8h..." />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Próxima visita</label>
                <input type="date" value={form.proximaVisita || ''} onChange={e => setForm({ ...form, proximaVisita: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Notas adicionales</label>
              <textarea rows={2} value={form.notas || ''} onChange={e => setForm({ ...form, notas: e.target.value })} />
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

export default HistorialPage;
