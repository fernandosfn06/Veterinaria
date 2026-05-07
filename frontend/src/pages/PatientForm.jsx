import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const INITIAL = {
  name: '', breed: '', age: '', weight: '', sex: '', color: '', microchip: '',
  sterilized: false, bloodType: '', ownerName: '', ownerPhone: '', ownerEmail: '',
  ownerAddress: '', allergies: '', notes: '', status: 'Estable'
};

const Input = ({ label, field, type = 'text', placeholder, required, form, onChange }) => (
  <div className="form-group">
    <label className={`form-label ${required ? 'required' : ''}`}>{label}</label>
    <input type={type} className="form-control" placeholder={placeholder}
      value={form[field] || ''} onChange={onChange(field)} required={required} />
  </div>
);

const Select = ({ label, field, options, required, form, onChange }) => (
  <div className="form-group">
    <label className={`form-label ${required ? 'required' : ''}`}>{label}</label>
    <select className="form-control" value={form[field] || ''} onChange={onChange(field)} required={required}>
      <option value="">Seleccionar...</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const PatientForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      api.get(`/patients/${id}`).then(res => setForm({ ...INITIAL, ...res.data }))
        .catch(() => navigate('/patients'));
    }
  }, [id, isEdit, navigate]);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/patients/${id}`, form);
        navigate(`/patients/${id}`);
      } else {
        const res = await api.post('/patients', form);
        navigate(`/patients/${res.data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el paciente');
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">{isEdit ? '✏️ Editar Paciente' : '🐶 Nuevo Paciente'}</div>
          <div className="page-subtitle">{isEdit ? 'Actualiza los datos del paciente' : 'Registra un nuevo paciente en el sistema'}</div>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Cancelar</button>
      </div>

      <div className="page-content">
        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">🐕 Datos del Paciente</div></div>
            <div className="card-body">
              <div className="form-section">
                <div className="form-row">
                  <Input label="Nombre del perro" field="name" placeholder="Ej: Max" required form={form} onChange={set} />
                  <Input label="Raza" field="breed" placeholder="Ej: Labrador Retriever" required form={form} onChange={set} />
                </div>
                <div className="form-row-3">
                  <Input label="Edad (años)" field="age" type="number" placeholder="3" required form={form} onChange={set} />
                  <Input label="Peso (kg)" field="weight" type="number" placeholder="25.5" form={form} onChange={set} />
                  <Select label="Sexo" field="sex" options={['Macho', 'Hembra']} required form={form} onChange={set} />
                </div>
                <div className="form-row">
                  <Input label="Color / Pelaje" field="color" placeholder="Ej: Dorado, Negro..." form={form} onChange={set} />
                  <Input label="Número de microchip" field="microchip" placeholder="Ej: 956000..." form={form} onChange={set} />
                </div>
                <div className="form-row">
                  <Select label="Tipo de sangre" field="bloodType" options={['DEA 1.1+', 'DEA 1.1-', 'DEA 1.2+', 'DEA 1.2-', 'DEA 7', 'Otro']} form={form} onChange={set} />
                  {isEdit && (
                    <Select label="Estado actual" field="status" options={['Estable', 'Enfermo', 'Grave', 'En tratamiento', 'Fallecido']} form={form} onChange={set} />
                  )}
                </div>
                <div className="checkbox-group">
                  <input type="checkbox" id="sterilized" checked={!!form.sterilized} onChange={set('sterilized')} />
                  <label htmlFor="sterilized" style={{ cursor: 'pointer', fontWeight: 500, color: 'var(--gray-700)', fontSize: 13 }}>✂️ Perro esterilizado / castrado</label>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">👤 Datos del Dueño</div></div>
            <div className="card-body">
              <div className="form-row">
                <Input label="Nombre del dueño" field="ownerName" placeholder="Ej: Juan Pérez" required form={form} onChange={set} />
                <Input label="Teléfono" field="ownerPhone" type="tel" placeholder="+34 600 000 000" form={form} onChange={set} />
              </div>
              <div className="form-row">
                <Input label="Email" field="ownerEmail" type="email" placeholder="juan@ejemplo.com" form={form} onChange={set} />
                <Input label="Dirección" field="ownerAddress" placeholder="Calle Mayor 1, Ciudad" form={form} onChange={set} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">🏥 Notas Médicas</div></div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Alergias conocidas</label>
                <input className="form-control" placeholder="Ej: Penicilina, pollo..." value={form.allergies || ''} onChange={set('allergies')} />
              </div>
              <div className="form-group">
                <label className="form-label">Notas adicionales</label>
                <textarea className="form-control" placeholder="Observaciones generales del paciente..." value={form.notes || ''} onChange={set('notes')} rows={3} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Guardando...' : isEdit ? '✅ Actualizar Paciente' : '✅ Registrar Paciente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
