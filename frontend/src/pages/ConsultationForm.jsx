import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const EMPTY_MED = { name: '', dose: '', frequency: '', duration: '' };

const ConsultationForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    reason: '', symptoms: '', diagnosis: '', treatment: '',
    vetName: '', weight: '', temperature: '', heartRate: '', respiratoryRate: '',
    observations: '', followUpDate: '', medications: []
  });

  useEffect(() => {
    api.get(`/patients/${id}`).then(res => setPatient(res.data))
      .catch(() => navigate('/patients'));
  }, [id, navigate]);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const addMed = () => setForm(prev => ({ ...prev, medications: [...prev.medications, { ...EMPTY_MED }] }));
  const removeMed = (i) => setForm(prev => ({ ...prev, medications: prev.medications.filter((_, idx) => idx !== i) }));
  const setMed = (i, field) => (e) => setForm(prev => {
    const meds = [...prev.medications];
    meds[i] = { ...meds[i], [field]: e.target.value };
    return { ...prev, medications: meds };
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form, patient: id };
      const numFields = ['weight', 'temperature', 'heartRate', 'respiratoryRate'];
      numFields.forEach(f => { if (payload[f]) payload[f] = parseFloat(payload[f]); else delete payload[f]; });
      if (!payload.followUpDate) delete payload.followUpDate;
      await api.post('/consultations', payload);
      navigate(`/patients/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la consulta');
    }
    setLoading(false);
  };

  if (!patient) return <div className="loading"><div className="spinner" /><span>Cargando...</span></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🩺 Nueva Consulta</div>
          <div className="page-subtitle">Paciente: <strong>{patient.name}</strong> ({patient.breed}) · Dueño: {patient.ownerName}</div>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Cancelar</button>
      </div>

      <div className="page-content">
        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">📋 Datos Generales</div></div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label required">Fecha de consulta</label>
                  <input type="date" className="form-control" value={form.date} onChange={set('date')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Médico veterinario</label>
                  <input className="form-control" placeholder="Nombre del veterinario" value={form.vetName} onChange={set('vetName')} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label required">Motivo de consulta</label>
                <input className="form-control" placeholder="Describe el motivo principal de la visita..." value={form.reason} onChange={set('reason')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Síntomas observados</label>
                <textarea className="form-control" placeholder="Describe los síntomas del paciente..." value={form.symptoms} onChange={set('symptoms')} rows={3} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">📊 Signos Vitales</div></div>
            <div className="card-body">
              <div className="form-row" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                <div className="form-group">
                  <label className="form-label">⚖️ Peso (kg)</label>
                  <input type="number" step="0.1" className="form-control" placeholder="25.5" value={form.weight} onChange={set('weight')} />
                </div>
                <div className="form-group">
                  <label className="form-label">🌡️ Temperatura (°C)</label>
                  <input type="number" step="0.1" className="form-control" placeholder="38.5" value={form.temperature} onChange={set('temperature')} />
                </div>
                <div className="form-group">
                  <label className="form-label">❤️ Frec. Cardiaca (bpm)</label>
                  <input type="number" className="form-control" placeholder="80" value={form.heartRate} onChange={set('heartRate')} />
                </div>
                <div className="form-group">
                  <label className="form-label">🫁 Frec. Respiratoria</label>
                  <input type="number" className="form-control" placeholder="20" value={form.respiratoryRate} onChange={set('respiratoryRate')} />
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">🔬 Diagnóstico y Tratamiento</div></div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Diagnóstico</label>
                <input className="form-control" placeholder="Diagnóstico clínico..." value={form.diagnosis} onChange={set('diagnosis')} />
              </div>
              <div className="form-group">
                <label className="form-label">Plan de tratamiento</label>
                <textarea className="form-control" placeholder="Describe el tratamiento indicado..." value={form.treatment} onChange={set('treatment')} rows={3} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div className="card-title">💊 Medicamentos</div>
              <button type="button" className="btn btn-sm btn-secondary" onClick={addMed}>+ Agregar Medicamento</button>
            </div>
            <div className="card-body">
              {form.medications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--gray-400)', fontSize: 13 }}>
                  No hay medicamentos agregados. Haz clic en "+ Agregar Medicamento".
                </div>
              ) : form.medications.map((m, i) => (
                <div key={i} style={{ background: 'var(--gray-50)', border: '1px solid var(--gray-200)', borderRadius: 8, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }}>Medicamento #{i + 1}</div>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => removeMed(i)}>Eliminar</button>
                  </div>
                  <div className="form-row" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Nombre</label>
                      <input className="form-control" placeholder="Amoxicilina" value={m.name} onChange={setMed(i, 'name')} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Dosis</label>
                      <input className="form-control" placeholder="250mg" value={m.dose} onChange={setMed(i, 'dose')} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Frecuencia</label>
                      <input className="form-control" placeholder="Cada 12h" value={m.frequency} onChange={setMed(i, 'frequency')} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Duración</label>
                      <input className="form-control" placeholder="7 días" value={m.duration} onChange={setMed(i, 'duration')} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">📝 Observaciones y Seguimiento</div></div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Observaciones adicionales</label>
                <textarea className="form-control" placeholder="Notas adicionales del veterinario..." value={form.observations} onChange={set('observations')} rows={3} />
              </div>
              <div className="form-group">
                <label className="form-label">📅 Fecha de seguimiento</label>
                <input type="date" className="form-control" value={form.followUpDate} onChange={set('followUpDate')} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Guardando...' : '✅ Registrar Consulta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConsultationForm;
