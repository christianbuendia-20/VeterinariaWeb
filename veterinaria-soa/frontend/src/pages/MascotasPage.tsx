import React, { useEffect, useState } from 'react';
import { Mascota, Cliente } from '../types';
import { mascotaService, clienteService } from '../services';

const EMPTY_MASCOTA: Mascota = {
  nombre: '', especie: '', raza: '', sexo: 'M', pesoKg: undefined,
  fechaNacimiento: '', cliente: { id: 0 }
};

const MascotasPage: React.FC = () => {
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState<Mascota | null>(null);
  const [form, setForm] = useState<Mascota>(EMPTY_MASCOTA);
  const [filtroCliente, setFiltroCliente] = useState('');
  const [error, setError] = useState('');

  const cargar = async (clienteId?: number) => {
    setLoading(true);
    try {
      const { data } = await mascotaService.listar(clienteId ? { clienteId } : {});
      setMascotas(data);
    } catch {
      setError('No se pudo cargar la lista de mascotas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
    clienteService.listar().then(r => setClientes(r.data));
  }, []);

  const abrirCrear = () => { setEditando(null); setForm(EMPTY_MASCOTA); setShowModal(true); };

  const abrirEditar = (m: Mascota) => { setEditando(m); setForm({ ...m }); setShowModal(true); };

  const cerrarModal = () => { setShowModal(false); setError(''); };

  const guardar = async () => {
    if (!form.cliente.id) { setError('Selecciona un cliente dueño.'); return; }
    try {
      if (editando?.id) {
        await mascotaService.actualizar(editando.id, form);
      } else {
        await mascotaService.crear(form);
      }
      cerrarModal();
      cargar(filtroCliente ? Number(filtroCliente) : undefined);
    } catch (err: any) {
      setError(err.response?.data?.mensaje || 'Error al guardar.');
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar esta mascota?')) return;
    try { await mascotaService.eliminar(id); cargar(); }
    catch { alert('No se pudo eliminar la mascota.'); }
  };

  const nombreCliente = (clienteId: number) => {
    const c = clientes.find(x => x.id === clienteId);
    return c ? `${c.nombre} ${c.apellido}` : `ID ${clienteId}`;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Mascotas</h1>
        <button className="btn btn-primary" onClick={abrirCrear}>+ Nueva mascota</button>
      </div>

      <div className="search-bar">
        <select
          value={filtroCliente}
          onChange={e => { setFiltroCliente(e.target.value); cargar(e.target.value ? Number(e.target.value) : undefined); }}
          style={{ padding: '0.55rem 0.8rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.92rem' }}
        >
          <option value="">Todos los clientes</option>
          {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
        </select>
      </div>

      {loading ? <div className="loading">Cargando...</div>
        : mascotas.length === 0 ? <div className="empty-state">No se encontraron mascotas.</div>
        : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Nombre</th><th>Especie</th><th>Raza</th>
                  <th>Sexo</th><th>Peso (kg)</th><th>Dueño</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {mascotas.map(m => (
                  <tr key={m.id}>
                    <td>{m.id}</td>
                    <td>{m.nombre}</td>
                    <td>{m.especie}</td>
                    <td>{m.raza || '—'}</td>
                    <td>{m.sexo || '—'}</td>
                    <td>{m.pesoKg ?? '—'}</td>
                    <td>{nombreCliente(m.cliente.id)}</td>
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-warning btn-sm" onClick={() => abrirEditar(m)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => eliminar(m.id!)}>Eliminar</button>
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
            <h2 className="modal-title">{editando ? 'Editar mascota' : 'Nueva mascota'}</h2>
            {error && <p style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            <div className="form-group">
              <label>Dueño *</label>
              <select value={form.cliente.id || ''} onChange={e => setForm({ ...form, cliente: { id: Number(e.target.value) } })}>
                <option value="">Seleccionar cliente</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Nombre *</label>
              <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Especie *</label>
              <select value={form.especie} onChange={e => setForm({ ...form, especie: e.target.value })}>
                <option value="">Seleccionar</option>
                <option value="Perro">Perro</option>
                <option value="Gato">Gato</option>
                <option value="Ave">Ave</option>
                <option value="Conejo">Conejo</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div className="form-group">
              <label>Raza</label>
              <input value={form.raza || ''} onChange={e => setForm({ ...form, raza: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Sexo</label>
                <select value={form.sexo || 'M'} onChange={e => setForm({ ...form, sexo: e.target.value as 'M' | 'F' })}>
                  <option value="M">Macho</option>
                  <option value="F">Hembra</option>
                </select>
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Peso (kg)</label>
                <input type="number" step="0.1" value={form.pesoKg || ''} onChange={e => setForm({ ...form, pesoKg: Number(e.target.value) })} />
              </div>
            </div>
            <div className="form-group">
              <label>Fecha de nacimiento</label>
              <input type="date" value={form.fechaNacimiento || ''} onChange={e => setForm({ ...form, fechaNacimiento: e.target.value })} />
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

export default MascotasPage;
