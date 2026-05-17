import React, { useEffect, useState } from 'react';
import { Cliente } from '../types';
import { clienteService } from '../services';

const EMPTY_CLIENTE: Cliente = {
  nombre: '', apellido: '', email: '', telefono: '', direccion: ''
};

const ClientesPage: React.FC = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [form, setForm] = useState<Cliente>(EMPTY_CLIENTE);
  const [error, setError] = useState('');

  const cargar = async (nombre?: string) => {
    setLoading(true);
    try {
      const { data } = await clienteService.listar(nombre);
      setClientes(data);
    } catch {
      setError('No se pudo cargar la lista de clientes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const abrirCrear = () => {
    setEditando(null);
    setForm(EMPTY_CLIENTE);
    setShowModal(true);
  };

  const abrirEditar = (c: Cliente) => {
    setEditando(c);
    setForm({ ...c });
    setShowModal(true);
  };

  const cerrarModal = () => { setShowModal(false); setError(''); };

  const guardar = async () => {
    try {
      if (editando?.id) {
        await clienteService.actualizar(editando.id, form);
      } else {
        await clienteService.crear(form);
      }
      cerrarModal();
      cargar();
    } catch (err: any) {
      const msg = err.response?.data?.mensaje || 'Error al guardar el cliente.';
      setError(msg);
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm('¿Eliminar este cliente?')) return;
    try {
      await clienteService.eliminar(id);
      cargar();
    } catch {
      alert('No se puede eliminar: el cliente tiene registros asociados.');
    }
  };

  const buscar = () => cargar(busqueda || undefined);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Clientes</h1>
        <button className="btn btn-primary" onClick={abrirCrear}>+ Nuevo cliente</button>
      </div>

      <div className="search-bar">
        <input
          placeholder="Buscar por nombre o apellido..."
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && buscar()}
        />
        <button className="btn btn-secondary" onClick={buscar}>Buscar</button>
        <button className="btn btn-secondary" onClick={() => { setBusqueda(''); cargar(); }}>Limpiar</button>
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : clientes.length === 0 ? (
        <div className="empty-state">No se encontraron clientes.</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map(c => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.nombre} {c.apellido}</td>
                  <td>{c.email}</td>
                  <td>{c.telefono || '—'}</td>
                  <td>{c.direccion || '—'}</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button className="btn btn-warning btn-sm" onClick={() => abrirEditar(c)}>Editar</button>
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
            <h2 className="modal-title">{editando ? 'Editar cliente' : 'Nuevo cliente'}</h2>
            {error && <p style={{ color: 'red', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            <div className="form-group">
              <label>Nombre *</label>
              <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Apellido *</label>
              <input value={form.apellido} onChange={e => setForm({ ...form, apellido: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Teléfono</label>
              <input value={form.telefono || ''} onChange={e => setForm({ ...form, telefono: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Dirección</label>
              <input value={form.direccion || ''} onChange={e => setForm({ ...form, direccion: e.target.value })} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={cerrarModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardar}>
                {editando ? 'Actualizar' : 'Crear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientesPage;
