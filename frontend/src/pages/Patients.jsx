import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['Todos', 'Estable', 'Enfermo', 'Grave', 'En tratamiento', 'Fallecido'];

const breedEmoji = (breed) => {
  const b = breed?.toLowerCase() || '';
  if (b.includes('labrador') || b.includes('golden')) return '🦮';
  if (b.includes('pastor') || b.includes('husky')) return '🐕‍🦺';
  if (b.includes('chihuahua') || b.includes('poodle') || b.includes('caniche')) return '🐩';
  return '🐶';
};

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [view, setView] = useState('grid');

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter !== 'Todos') params.status = statusFilter;
      const res = await api.get('/patients', { params });
      setPatients(res.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchPatients, 300);
    return () => clearTimeout(t);
  }, [fetchPatients]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Eliminar a ${name}? Esta acción no se puede deshacer.`)) return;
    try {
      await api.delete(`/patients/${id}`);
      setPatients(prev => prev.filter(p => p._id !== id));
    } catch { alert('Error al eliminar el paciente'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🐕 Pacientes</div>
          <div className="page-subtitle">{patients.length} paciente{patients.length !== 1 ? 's' : ''} registrado{patients.length !== 1 ? 's' : ''}</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className={`btn ${view === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setView('grid')} title="Vista cuadrícula"
          >⊞</button>
          <button
            className={`btn ${view === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setView('list')} title="Vista lista"
          >☰</button>
          <Link to="/patients/new" className="btn btn-primary">➕ Nuevo Paciente</Link>
        </div>
      </div>

      <div className="page-content">
        <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="form-control"
                placeholder="Buscar por nombre, raza o dueño..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-pills">
              {STATUSES.map(s => (
                <button
                  key={s}
                  className={`filter-pill ${statusFilter === s ? 'active' : ''}`}
                  onClick={() => setStatusFilter(s)}
                >{s}</button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /><span>Buscando pacientes...</span></div>
        ) : patients.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🐾</div>
            <h3>No se encontraron pacientes</h3>
            <p>Intenta cambiar los filtros o <Link to="/patients/new" style={{ color: 'var(--primary)' }}>registra un nuevo paciente</Link></p>
          </div>
        ) : view === 'grid' ? (
          <div className="patients-grid">
            {patients.map(p => (
              <Link key={p._id} to={`/patients/${p._id}`} className="patient-card">
                <div className="patient-card-header">
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div className="patient-avatar">{breedEmoji(p.breed)}</div>
                    <div>
                      <div className="patient-name">{p.name}</div>
                      <div className="patient-breed">{p.breed}</div>
                    </div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div style={{ borderTop: '1px solid var(--gray-100)', paddingTop: 10, marginTop: 4 }}>
                  <div className="patient-info-row">👤 <span>{p.ownerName}</span></div>
                  <div className="patient-info-row">🎂 <span>{p.age} año{p.age !== 1 ? 's' : ''}</span> &nbsp;·&nbsp; ⚤ {p.sex}</div>
                  {p.weight && <div className="patient-info-row">⚖️ <span>{p.weight} kg</span></div>}
                  {p.ownerPhone && <div className="patient-info-row">📞 <span>{p.ownerPhone}</span></div>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Raza / Edad</th>
                    <th>Dueño</th>
                    <th>Estado</th>
                    <th>Registro</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p._id}>
                      <td>
                        <Link to={`/patients/${p._id}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                          {breedEmoji(p.breed)} {p.name}
                        </Link>
                      </td>
                      <td>{p.breed} · {p.age} año{p.age !== 1 ? 's' : ''} · {p.sex}</td>
                      <td>
                        <div>{p.ownerName}</div>
                        <div className="text-sm text-muted">{p.ownerPhone}</div>
                      </td>
                      <td><StatusBadge status={p.status} /></td>
                      <td className="text-sm text-muted">{new Date(p.createdAt).toLocaleDateString('es-ES')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link to={`/patients/${p._id}/edit`} className="btn btn-sm btn-secondary">✏️</Link>
                          <button className="btn btn-sm btn-danger" onClick={(e) => { e.preventDefault(); handleDelete(p._id, p.name); }}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Patients;
