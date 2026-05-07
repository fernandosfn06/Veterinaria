import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import es from 'date-fns/locale/es';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import api from '../api/axios';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const locales = { es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

const Icon = ({ name, className = '' }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

const TYPE_COLORS = {
  Completada: { bg: '#ccf2f4', text: '#006970', border: '#14b8a6' },
  Programada: { bg: '#dbeafe', text: '#1d4ed8', border: '#3b82f6' },
  Cancelada:  { bg: '#fee2e2', text: '#991b1b', border: '#ef4444' },
};

const CustomToolbar = ({ label, onNavigate, onView, view }) => (
  <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
    <div className="flex items-center gap-4">
      <h2 className="text-xl font-semibold text-on-surface">{label}</h2>
      <div className="flex bg-surface-container rounded-lg p-1">
        <button onClick={() => onNavigate('PREV')} className="p-1 hover:bg-surface-container-high rounded-md transition-colors">
          <Icon name="chevron_left" />
        </button>
        <button onClick={() => onNavigate('TODAY')} className="px-3 py-1 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-md transition-colors">
          Hoy
        </button>
        <button onClick={() => onNavigate('NEXT')} className="p-1 hover:bg-surface-container-high rounded-md transition-colors">
          <Icon name="chevron_right" />
        </button>
      </div>
    </div>
    <div className="flex bg-surface-container p-1 rounded-lg">
      {[
        { key: 'month', label: 'Mes' },
        { key: 'week', label: 'Semana' },
        { key: 'day', label: 'Día' },
      ].map(({ key, label }) => (
        <button
          key={key}
          onClick={() => onView(key)}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            view === key
              ? 'bg-surface-container-lowest shadow-sm text-primary'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

const CalendarPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newAppt, setNewAppt] = useState({
    patient: '', date: '', time: '09:00', reason: '', notes: '', duration: 30,
  });

  const fetchData = useCallback(async () => {
    try {
      const [aRes, pRes] = await Promise.all([api.get('/appointments'), api.get('/patients')]);
      setAppointments(aRes.data);
      setPatients(pRes.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const today = new Date();
  const todayAppts = appointments
    .filter(a => {
      const d = new Date(a.date);
      return d.getDate() === today.getDate()
        && d.getMonth() === today.getMonth()
        && d.getFullYear() === today.getFullYear();
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const pendingAppts = appointments
    .filter(a => a.status === 'Programada')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  const events = appointments.map(a => ({
    id: a._id,
    title: `${a.patient?.name || 'Sin nombre'} — ${a.reason}`,
    start: new Date(a.date),
    end: new Date(new Date(a.date).getTime() + (a.duration || 30) * 60000),
    resource: a,
    status: a.status,
  }));

  const eventStyleGetter = (event) => {
    const c = TYPE_COLORS[event.status] || TYPE_COLORS.Programada;
    return {
      style: {
        backgroundColor: c.bg,
        color: c.text,
        borderLeft: `4px solid ${c.border}`,
        borderRadius: '4px',
        border: 'none',
        fontSize: '11px',
        fontWeight: 600,
        padding: '2px 6px',
      },
    };
  };

  const handleSelectSlot = ({ start }) => {
    const d = new Date(start);
    setNewAppt({
      patient: '', reason: '', notes: '', duration: 30,
      date: d.toISOString().split('T')[0],
      time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    });
    setModalOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event.resource);
    setDetailModal(true);
  };

  const handleSaveAppt = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/appointments', {
        patient: newAppt.patient,
        date: new Date(`${newAppt.date}T${newAppt.time}`).toISOString(),
        reason: newAppt.reason,
        notes: newAppt.notes,
        duration: parseInt(newAppt.duration),
      });
      setModalOpen(false);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al crear la cita');
    }
    setSaving(false);
  };

  const handleUpdateStatus = async (apptId, status) => {
    try {
      await api.put(`/appointments/${apptId}`, { status });
      setDetailModal(false);
      await fetchData();
    } catch { alert('Error al actualizar la cita'); }
  };

  const handleDeleteAppt = async (apptId) => {
    if (!window.confirm('¿Eliminar esta cita?')) return;
    try {
      await api.delete(`/appointments/${apptId}`);
      setDetailModal(false);
      await fetchData();
    } catch { alert('Error al eliminar la cita'); }
  };

  const set = (field) => (e) => setNewAppt(prev => ({ ...prev, [field]: e.target.value }));

  const messages = {
    allDay: 'Todo el día', previous: '‹', next: '›',
    today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día', agenda: 'Agenda',
    date: 'Fecha', time: 'Hora', event: 'Evento', noEventsInRange: 'Sin citas en este período',
  };

  return (
    <div className="flex overflow-hidden" style={{ height: 'calc(100vh - 65px)' }}>
      {/* Calendar section */}
      <section className="flex-1 flex flex-col gap-4 p-6 overflow-hidden">
        <div className="flex-1 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm flex flex-col overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center flex-1">
              <div className="w-8 h-8 border-2 border-surface-container border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ flex: 1, fontFamily: 'Manrope, sans-serif' }}
              culture="es"
              messages={messages}
              eventPropGetter={eventStyleGetter}
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              selectable
              views={['month', 'week', 'day']}
              defaultView="month"
              popup
              components={{ toolbar: CustomToolbar }}
            />
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 py-1">
          {[
            { color: 'bg-teal-500', label: 'Completada' },
            { color: 'bg-blue-500', label: 'Programada' },
            { color: 'bg-red-500', label: 'Cancelada' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${color}`} />
              <span className="text-xs font-semibold text-on-surface-variant">{label}</span>
            </div>
          ))}
          <button
            onClick={() => {
              const now = new Date();
              setNewAppt({ patient: '', reason: '', notes: '', duration: 30,
                date: now.toISOString().split('T')[0], time: '09:00' });
              setModalOpen(true);
            }}
            className="ml-auto bg-primary text-on-primary px-5 py-2 rounded-full text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <Icon name="add" className="text-[16px]" />
            Nueva Cita
          </button>
        </div>
      </section>

      {/* Right sidebar */}
      <aside className="w-[360px] border-l border-outline-variant bg-surface p-6 flex flex-col gap-6 overflow-y-auto">
        {/* Today's Schedule */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-on-surface">Agenda de Hoy</h3>
          {todayAppts.length === 0 ? (
            <div className="text-center py-8 text-on-surface-variant">
              <Icon name="event_available" className="text-3xl mb-2 text-outline" />
              <p className="text-sm">Sin citas hoy</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayAppts.map(appt => {
                const c = TYPE_COLORS[appt.status] || TYPE_COLORS.Programada;
                return (
                  <div
                    key={appt._id}
                    onClick={() => { setSelectedEvent(appt); setDetailModal(true); }}
                    className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/50 flex gap-4 hover:shadow-sm transition-all cursor-pointer"
                    style={{ borderLeft: `4px solid ${c.border}` }}
                  >
                    <div className="flex flex-col items-center justify-center min-w-[52px] border-r border-outline-variant pr-4">
                      <span className="text-xs font-bold text-primary">
                        {new Date(appt.date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false })}
                      </span>
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <span className="font-bold text-sm text-on-surface truncate">
                        {appt.patient?.name || 'Paciente'}
                      </span>
                      <span className="text-xs text-on-surface-variant truncate">{appt.reason}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pending Requests */}
        <div className="space-y-4 pt-4 border-t border-outline-variant">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-on-surface">Próximas Citas</h3>
            {pendingAppts.length > 0 && (
              <span className="bg-error-container text-on-error-container text-[11px] px-2 py-0.5 rounded-full font-bold">
                {pendingAppts.length}
              </span>
            )}
          </div>
          {pendingAppts.length === 0 ? (
            <div className="text-center py-8 text-on-surface-variant">
              <Icon name="check_circle" className="text-3xl mb-2 text-outline" />
              <p className="text-sm">Sin citas pendientes</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingAppts.map(appt => (
                <div
                  key={appt._id}
                  className="p-4 bg-surface-container-highest rounded-xl border border-outline-variant flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-surface-container-lowest rounded-full flex items-center justify-center text-primary border border-outline-variant font-bold text-sm">
                      {appt.patient?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-on-surface">{appt.patient?.name || 'Patient'}</p>
                      <p className="text-xs text-on-surface-variant">
                        {new Date(appt.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  {appt.reason && (
                    <p className="text-xs text-on-surface-variant italic">"{appt.reason}"</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(appt._id, 'Completada')}
                      className="flex-1 bg-primary text-on-primary py-1.5 rounded-lg text-xs font-bold"
                    >
                      Completar
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(appt._id, 'Cancelada')}
                      className="flex-1 bg-surface-container-lowest text-on-surface-variant py-1.5 rounded-lg text-xs border border-outline-variant"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats card */}
        <div className="bg-primary-container text-on-primary-container p-6 rounded-2xl relative overflow-hidden mt-auto">
          <div className="relative z-10">
            <p className="text-xs font-semibold opacity-80 mb-1">Eficiencia de la Clínica</p>
            <h4 className="text-xl font-semibold text-on-primary-fixed mb-4">
              {appointments.filter(a => a.status === 'Completada').length} Completadas
            </h4>
            <p className="text-sm text-on-primary-fixed opacity-70">
              {appointments.filter(a => a.status === 'Programada').length} pendientes
            </p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Icon name="analytics" className="text-[120px]" />
          </div>
        </div>
      </aside>

      {/* New Appointment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva Cita"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSaveAppt} disabled={saving}>
              {saving ? 'Guardando...' : 'Agendar Cita'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label required">Paciente</label>
          <select className="form-control" value={newAppt.patient} onChange={set('patient')} required>
            <option value="">Seleccionar paciente...</option>
            {patients.map(p => (
              <option key={p._id} value={p._id}>{p.name} ({p.breed}) — {p.ownerName}</option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label required">Fecha</label>
            <input type="date" className="form-control" value={newAppt.date} onChange={set('date')} required />
          </div>
          <div className="form-group">
            <label className="form-label required">Hora</label>
            <input type="time" className="form-control" value={newAppt.time} onChange={set('time')} required />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label required">Motivo</label>
          <input className="form-control" placeholder="Ej. Revisión anual, Vacunación..." value={newAppt.reason} onChange={set('reason')} required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Duración (minutos)</label>
            <select className="form-control" value={newAppt.duration} onChange={set('duration')}>
              {[15, 30, 45, 60, 90].map(d => <option key={d} value={d}>{d} min</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Notas</label>
          <textarea className="form-control" placeholder="Información adicional..." value={newAppt.notes} onChange={set('notes')} rows={2} />
        </div>
      </Modal>

      {/* Detail Modal */}
      {selectedEvent && (
        <Modal
          open={detailModal}
          onClose={() => setDetailModal(false)}
          title="Detalles de la Cita"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteAppt(selectedEvent._id)}>Eliminar</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary" onClick={() => setDetailModal(false)}>Cerrar</button>
                {selectedEvent.status === 'Programada' && (
                  <>
                    <button className="btn btn-success" onClick={() => handleUpdateStatus(selectedEvent._id, 'Completada')}>Marcar Completa</button>
                    <button className="btn btn-danger" onClick={() => handleUpdateStatus(selectedEvent._id, 'Cancelada')}>Cancelar</button>
                  </>
                )}
              </div>
            </div>
          }
        >
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedEvent.patient?.name}</div>
                <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>
                  {selectedEvent.patient?.breed} · {selectedEvent.patient?.ownerName}
                </div>
              </div>
              <StatusBadge status={selectedEvent.status} />
            </div>
            <div className="divider" />
            {[
              ['Fecha', new Date(selectedEvent.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })],
              ['Hora', new Date(selectedEvent.date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })],
              ['Duración', `${selectedEvent.duration} minutos`],
              ['Motivo', selectedEvent.reason],
              ['Notas', selectedEvent.notes],
            ].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12, fontSize: 13 }}>
                <span style={{ color: 'var(--gray-500)', minWidth: 80 }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CalendarPage;
