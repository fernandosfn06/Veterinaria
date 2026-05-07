import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const Icon = ({ name, className = '' }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

const statusStyle = (status) => {
  if (!status) return 'bg-yellow-100 text-yellow-800';
  const s = status.toLowerCase();
  if (s === 'completada') return 'bg-teal-100 text-teal-800';
  if (s === 'cancelada') return 'bg-red-100 text-red-900';
  if (s === 'programada') return 'bg-yellow-100 text-yellow-800';
  if (s === 'grave' || s === 'crítico') return 'bg-red-100 text-red-900';
  return 'bg-yellow-100 text-yellow-800';
};

const statusLabel = (status) => {
  if (!status) return 'Pendiente';
  const map = {
    completada: 'Completada',
    cancelada: 'Cancelada',
    programada: 'Programada',
  };
  return map[status.toLowerCase()] || status;
};

const MetricCard = ({ icon, iconBg, iconColor, badge, badgeColor, label, value, footer, progress }) => (
  <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-lg ${iconBg}`}>
        <Icon name={icon} className={iconColor} />
      </div>
      <span className={`text-xs font-semibold px-2 py-1 rounded ${badgeColor}`}>{badge}</span>
    </div>
    <p className="text-outline text-[11px] font-semibold uppercase tracking-wider">{label}</p>
    <h3 className="text-2xl font-bold text-on-surface mt-1">{value}</h3>
    {footer && <p className="mt-2 text-sm text-on-surface-variant">{footer}</p>}
    {progress !== undefined && (
      <div className="mt-4 w-full bg-surface-container h-1 rounded-full overflow-hidden">
        <div className="bg-primary h-full rounded-full" style={{ width: `${progress}%` }} />
      </div>
    )}
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/stats'), api.get('/appointments')])
      .then(([sRes, aRes]) => {
        setStats(sRes.data);
        const today = new Date();
        const todayAppts = (aRes.data || [])
          .filter(a => {
            const d = new Date(a.date);
            return d.getDate() === today.getDate()
              && d.getMonth() === today.getMonth()
              && d.getFullYear() === today.getFullYear();
          })
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 5);
        setAppointments(todayAppts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-surface-container border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const totalPatients = stats?.totalPatients ?? 0;
  const todayAppts = stats?.todayAppointments ?? 0;
  const sickCount = (stats?.sickPatients ?? 0) + (stats?.criticalPatients ?? 0);
  const inTreatment = stats?.treatmentPatients ?? 0;

  return (
    <div className="p-6 max-w-[1600px]">
      {/* Page header */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-on-surface tracking-tight">Resumen Clínico</h2>
        <p className="text-base text-on-surface-variant mt-1">
          Esto es lo que está pasando en la clínica hoy.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <MetricCard
          icon="calendar_month"
          iconBg="bg-primary/10"
          iconColor="text-primary"
          badge={`+${todayAppts}`}
          badgeColor="text-secondary bg-secondary-container/20"
          label="Appointments Today"
          value={todayAppts}
          progress={Math.min((todayAppts / 30) * 100, 100)}
        />
        <MetricCard
          icon="medical_services"
          iconBg="bg-tertiary/10"
          iconColor="text-tertiary"
          badge="Estable"
          badgeColor="text-on-surface-variant bg-surface-container"
          label="Total Pacientes"
          value={totalPatients}
          footer={`${inTreatment} en tratamiento`}
        />
        <MetricCard
          icon="warning"
          iconBg="bg-error/10"
          iconColor="text-error"
          badge="Revisar"
          badgeColor="text-error bg-error-container"
          label="Necesita Atención"
          value={sickCount}
          footer="Enfermo o crítico"
        />
        <MetricCard
          icon="vaccines"
          iconBg="bg-secondary/10"
          iconColor="text-secondary"
          badge="Activo"
          badgeColor="text-primary bg-primary-fixed/30"
          label="En Tratamiento"
          value={inTreatment}
          footer="Casos activos"
        />
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointments table */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-outline-variant flex justify-between items-center">
            <h3 className="text-xl font-semibold text-on-surface">Citas de Hoy</h3>
            <Link to="/calendar" className="text-primary text-xs font-semibold hover:underline">
              Ver Calendario
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-on-surface-variant">
              <Icon name="event_busy" className="text-4xl mb-3 text-outline" />
              <p className="text-sm">No hay citas programadas para hoy</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-low">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-semibold text-outline uppercase tracking-wider">Mascota y Dueño</th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-outline uppercase tracking-wider">Hora</th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-outline uppercase tracking-wider">Motivo</th>
                    <th className="px-6 py-4 text-[11px] font-semibold text-outline uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {appointments.map(appt => (
                    <tr key={appt._id} className="hover:bg-surface-container-low/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                            {appt.patient?.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-on-surface">{appt.patient?.name || 'Desconocido'}</p>
                            <p className="text-xs text-outline">{appt.patient?.ownerName || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-on-surface">
                        {new Date(appt.date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-sm text-on-surface">{appt.reason}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${statusStyle(appt.status)}`}>
                          {statusLabel(appt.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/patients/${appt.patient?._id}`}
                          className="p-2 rounded-full hover:bg-surface-container-high text-outline group-hover:text-primary transition-colors inline-flex"
                        >
                          <Icon name="chevron_right" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right panels */}
        <div className="flex flex-col gap-6">
          {/* Quick Actions */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
            <h3 className="text-xl font-semibold text-on-surface mb-6">Acciones Rápidas</h3>
            <div className="space-y-3">
              {[
                { to: '/patients/new', icon: 'person_add', label: 'Nuevo Paciente' },
                { to: '/calendar', icon: 'event', label: 'Agendar Visita' },
                { to: '/patients', icon: 'search', label: 'Buscar Paciente' },
              ].map(({ to, icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-surface hover:bg-primary/5 border border-outline-variant transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <Icon name={icon} className="text-primary" />
                    <span className="text-sm font-bold text-on-surface">{label}</span>
                  </div>
                  <Icon name="arrow_forward" className="text-outline group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex-1">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-on-surface">Actividad Reciente</h3>
              <Icon name="history" className="text-outline" />
            </div>

            {stats?.recentConsultations?.length > 0 ? (
              <div className="space-y-5 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-outline-variant/30">
                {stats.recentConsultations.map((c, i) => {
                  const icons = ['check', 'edit', 'medication', 'inventory'];
                  const colors = [
                    'bg-primary-container text-on-primary-container',
                    'bg-secondary-container text-on-secondary-container',
                    'bg-tertiary-container text-on-tertiary-container',
                    'bg-error-container text-on-error-container',
                  ];
                  return (
                    <div key={c._id} className="relative pl-8">
                      <div className={`absolute left-0 top-1 w-6 h-6 rounded-full ${colors[i % 4]} flex items-center justify-center ring-4 ring-surface-container-lowest`}>
                        <Icon name={icons[i % 4]} className="text-[14px]" />
                      </div>
                      <p className="text-sm text-on-surface">
                        Consulta: <span className="font-bold">{c.patient?.name || 'Paciente'}</span>
                      </p>
                      <p className="text-[12px] text-outline">
                        {c.reason} · {new Date(c.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-on-surface-variant">
                <Icon name="history" className="text-3xl mb-2 text-outline" />
                <p className="text-sm">Sin actividad reciente</p>
              </div>
            )}

            <Link
              to="/patients"
              className="w-full mt-6 py-2 text-center text-primary text-xs font-semibold hover:bg-surface-container-low rounded-lg transition-colors block"
            >
              Ver Toda la Actividad
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
