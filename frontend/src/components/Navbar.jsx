import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Icon = ({ name }) => (
  <span className="material-symbols-outlined">{name}</span>
);

const navItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Panel' },
  { to: '/patients', icon: 'pets', label: 'Pacientes' },
  { to: '/calendar', icon: 'calendar_today', label: 'Citas' },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="h-screen w-64 flex flex-col fixed left-0 top-0 bg-surface-container-low shadow-sm z-50">
      <div className="flex flex-col h-full py-2 px-4">
        <div className="py-6 px-2 mb-4">
          <h1 className="text-2xl font-extrabold text-primary tracking-tight">VetCare</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">Sistema Veterinario</p>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive
                  ? 'flex items-center gap-3 px-4 py-3 rounded-lg text-primary font-bold border-r-4 border-primary bg-surface-container-high transition-all duration-200 active:scale-95'
                  : 'flex items-center gap-3 px-4 py-3 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors active:scale-95'
              }
            >
              <Icon name={icon} />
              <span className="text-sm font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-outline-variant space-y-2">
          <NavLink
            to="/patients/new"
            className="w-full bg-primary text-on-primary py-3 rounded-xl text-xs font-semibold tracking-widest flex items-center justify-center gap-2 mb-4 hover:opacity-90 transition-opacity"
          >
            <Icon name="add" />
            Nuevo Paciente
          </NavLink>
<button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <Icon name="logout" />
            <span className="text-sm font-medium">Cerrar Sesión</span>
          </button>
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface truncate">{user?.name || 'Admin'}</p>
              <p className="text-[10px] text-outline uppercase tracking-wider">{user?.role || 'Veterinarian'}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Navbar;
