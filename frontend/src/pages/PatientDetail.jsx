import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const STATUSES = ['Estable', 'Enfermo', 'Grave', 'En tratamiento', 'Fallecido'];

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [vaccineModal, setVaccineModal] = useState(false);
  const [vaccine, setVaccine] = useState({ name: '', date: '', nextDue: '', lot: '' });

  useEffect(() => {
    Promise.all([
      api.get(`/patients/${id}`),
      api.get(`/consultations/patient/${id}`),
      api.get(`/appointments/patient/${id}`)
    ]).then(([pRes, cRes, aRes]) => {
      setPatient(pRes.data);
      setConsultations(cRes.data);
      setAppointments(aRes.data);
      setLoading(false);
    }).catch(() => { navigate('/patients'); });
  }, [id, navigate]);

  const handleStatusChange = async (newStatus) => {
    setStatusLoading(true);
    try {
      const res = await api.patch(`/patients/${id}/status`, { status: newStatus });
      setPatient(res.data);
    } catch { alert('Error al actualizar el estado'); }
    setStatusLoading(false);
  };

  const handleDeleteConsultation = async (cId) => {
    if (!window.confirm('¿Eliminar esta consulta?')) return;
    try {
      await api.delete(`/consultations/${cId}`);
      setConsultations(prev => prev.filter(c => c._id !== cId));
    } catch { alert('Error al eliminar la consulta'); }
  };

  const handleDeletePatient = async () => {
    if (!window.confirm(`¿Eliminar permanentemente a ${patient.name}?`)) return;
    await api.delete(`/patients/${id}`);
    navigate('/patients');
  };

  const handleAddVaccine = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/patients/${id}/vaccines`, vaccine);
      setPatient(res.data);
      setVaccineModal(false);
      setVaccine({ name: '', date: '', nextDue: '', lot: '' });
    } catch { alert('Error al agregar la vacuna'); }
  };

  const handleDeleteVaccine = async (vId) => {
    if (!window.confirm('¿Eliminar esta vacuna?')) return;
    try {
      const res = await api.delete(`/patients/${id}/vaccines/${vId}`);
      setPatient(res.data);
    } catch { alert('Error al eliminar la vacuna'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /><span>Cargando...</span></div>;
  if (!patient) return null;

  const tabs = [
    { id: 'overview', label: 'Información', icon: '📋' },
    { id: 'consultations', label: `Consultas (${consultations.length})`, icon: '🩺' },
    { id: 'vaccines', label: `Vacunas (${patient.vaccines?.length || 0})`, icon: '💉' },
    { id: 'appointments', label: `Citas (${appointments.length})`, icon: '📅' },
  ];

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/patients" className="btn btn-secondary btn-sm">← Volver</Link>
          <div>
            <div className="page-title">{patient.name}</div>
            <div className="page-subtitle">{patient.breed} · Dueño: {patient.ownerName}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to={`/patients/${id}/edit`} className="btn btn-secondary">✏️ Editar</Link>
          <Link to={`/patients/${id}/consultation/new`} className="btn btn-primary">🩺 Nueva Consulta</Link>
          <button className="btn btn-danger" onClick={handleDeletePatient}>🗑️</button>
        </div>
      </div>

      <div className="page-content">
        <div className="patient-header">
          <div className="patient-header-avatar" style={{ fontSize: 36 }}>🐶</div>
          <div className="patient-header-info">
            <div className="patient-header-name">
              {patient.name}
              <StatusBadge status={patient.status} />
            </div>
            <div className="patient-header-meta">
              <span className="patient-meta-item">🐕 <strong>{patient.breed}</strong></span>
              <span className="patient-meta-item">🎂 <strong>{patient.age} año{patient.age !== 1 ? 's' : ''}</strong></span>
              <span className="patient-meta-item">⚤ <strong>{patient.sex}</strong></span>
              {patient.weight && <span className="patient-meta-item">⚖️ <strong>{patient.weight} kg</strong></span>}
              {patient.color && <span className="patient-meta-item">🎨 <strong>{patient.color}</strong></span>}
              {patient.sterilized && <span className="patient-meta-item">✂️ <strong>Esterilizado</strong></span>}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>Actualizar estado:</div>
            <select
              className="select-status"
              value={patient.status}
              onChange={e => handleStatusChange(e.target.value)}
              disabled={statusLoading}
            >
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <div className="card-header"><div className="card-title">👤 Datos del Dueño</div></div>
              <div className="card-body">
                {[
                  ['Nombre', patient.ownerName],
                  ['Teléfono', patient.ownerPhone],
                  ['Email', patient.ownerEmail],
                  ['Dirección', patient.ownerAddress],
                ].map(([label, value]) => value ? (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: 13 }}>
                    <span style={{ color: 'var(--gray-500)' }}>{label}</span>
                    <span style={{ fontWeight: 500, color: 'var(--gray-800)' }}>{value}</span>
                  </div>
                ) : null)}
              </div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">🏥 Datos Médicos</div></div>
              <div className="card-body">
                {[
                  ['Microchip', patient.microchip],
                  ['Tipo de sangre', patient.bloodType],
                  ['Alergias', patient.allergies],
                  ['Notas', patient.notes],
                ].map(([label, value]) => value ? (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: 13 }}>
                    <span style={{ color: 'var(--gray-500)' }}>{label}</span>
                    <span style={{ fontWeight: 500, color: 'var(--gray-800)', maxWidth: '60%', textAlign: 'right' }}>{value}</span>
                  </div>
                ) : null)}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 13 }}>
                  <span style={{ color: 'var(--gray-500)' }}>Esterilizado</span>
                  <span style={{ fontWeight: 500 }}>{patient.sterilized ? '✅ Sí' : '❌ No'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'consultations' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: 'var(--gray-700)' }}>Historial de consultas</div>
              <Link to={`/patients/${id}/consultation/new`} className="btn btn-primary btn-sm">+ Nueva Consulta</Link>
            </div>
            {consultations.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🩺</div>
                <h3>Sin consultas registradas</h3>
                <p>Registra la primera consulta para este paciente</p>
              </div>
            ) : consultations.map(c => (
              <div key={c._id} className="consultation-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div className="consultation-date">
                      📅 {new Date(c.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                      {c.vetName && <span style={{ marginLeft: 12, color: 'var(--gray-500)', fontSize: 12 }}>· Dr. {c.vetName}</span>}
                    </div>
                    <div className="consultation-reason">{c.reason}</div>
                    {c.diagnosis && <div className="consultation-diag">Dx: {c.diagnosis}</div>}
                  </div>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDeleteConsultation(c._id)}>🗑️</button>
                </div>

                {(c.weight || c.temperature || c.heartRate || c.respiratoryRate) && (
                  <div className="vitals-grid">
                    {c.weight && <div className="vital-item"><div className="vital-value">{c.weight}kg</div><div className="vital-label">Peso</div></div>}
                    {c.temperature && <div className="vital-item"><div className="vital-value">{c.temperature}°C</div><div className="vital-label">Temperatura</div></div>}
                    {c.heartRate && <div className="vital-item"><div className="vital-value">{c.heartRate}</div><div className="vital-label">FC (bpm)</div></div>}
                    {c.respiratoryRate && <div className="vital-item"><div className="vital-value">{c.respiratoryRate}</div><div className="vital-label">FR (rpm)</div></div>}
                  </div>
                )}

                {c.symptoms && <div style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 8 }}><strong>Síntomas:</strong> {c.symptoms}</div>}
                {c.treatment && <div style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}><strong>Tratamiento:</strong> {c.treatment}</div>}

                {c.medications?.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', marginBottom: 6 }}>MEDICAMENTOS</div>
                    {c.medications.map((m, i) => (
                      <div key={i} className="medication-item">
                        <div className="medication-name">💊 {m.name}</div>
                        <div className="medication-detail">{m.dose} · {m.frequency} · {m.duration}</div>
                      </div>
                    ))}
                  </div>
                )}

                {c.followUpDate && (
                  <div style={{ marginTop: 8, fontSize: 12, color: 'var(--primary)', fontWeight: 500 }}>
                    🔁 Seguimiento: {new Date(c.followUpDate).toLocaleDateString('es-ES')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'vaccines' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: 'var(--gray-700)' }}>Registro de vacunación</div>
              <button className="btn btn-primary btn-sm" onClick={() => setVaccineModal(true)}>+ Agregar Vacuna</button>
            </div>
            <div className="card">
              <div className="card-body">
                {patient.vaccines?.length === 0 || !patient.vaccines ? (
                  <div className="empty-state" style={{ padding: 30 }}>
                    <div className="empty-state-icon">💉</div>
                    <h3>Sin vacunas registradas</h3>
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th>Vacuna</th>
                        <th>Fecha aplicación</th>
                        <th>Próxima dosis</th>
                        <th>Lote</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {patient.vaccines.map(v => {
                        const nextDue = v.nextDue ? new Date(v.nextDue) : null;
                        const isOverdue = nextDue && nextDue < new Date();
                        return (
                          <tr key={v._id}>
                            <td style={{ fontWeight: 600 }}>💉 {v.name}</td>
                            <td>{v.date ? new Date(v.date).toLocaleDateString('es-ES') : '—'}</td>
                            <td style={{ color: isOverdue ? 'var(--danger)' : 'inherit' }}>
                              {nextDue ? nextDue.toLocaleDateString('es-ES') : '—'}
                              {isOverdue && <span style={{ fontSize: 11, marginLeft: 6 }}>⚠️ Vencida</span>}
                            </td>
                            <td>{v.lot || '—'}</td>
                            <td>
                              <button className="btn btn-sm btn-danger" onClick={() => handleDeleteVaccine(v._id)}>🗑️</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'appointments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: 'var(--gray-700)' }}>Citas programadas</div>
              <Link to="/calendar" className="btn btn-primary btn-sm">+ Agendar Cita</Link>
            </div>
            {appointments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📅</div>
                <h3>Sin citas registradas</h3>
                <p>Ve al calendario para agendar una cita</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {appointments.map(a => (
                  <div key={a._id} className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>📅 {new Date(a.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                      <div style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 2 }}>{a.reason}</div>
                      {a.notes && <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 2 }}>{a.notes}</div>}
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        open={vaccineModal}
        onClose={() => setVaccineModal(false)}
        title="💉 Agregar Vacuna"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setVaccineModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleAddVaccine}>Guardar Vacuna</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label required">Nombre de la vacuna</label>
          <input className="form-control" placeholder="Ej: Rabia, Parvovirus..." value={vaccine.name}
            onChange={e => setVaccine({ ...vaccine, name: e.target.value })} required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Fecha de aplicación</label>
            <input type="date" className="form-control" value={vaccine.date}
              onChange={e => setVaccine({ ...vaccine, date: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Próxima dosis</label>
            <input type="date" className="form-control" value={vaccine.nextDue}
              onChange={e => setVaccine({ ...vaccine, nextDue: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Número de lote</label>
          <input className="form-control" placeholder="Ej: LOT-2024-001" value={vaccine.lot}
            onChange={e => setVaccine({ ...vaccine, lot: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

export default PatientDetail;
