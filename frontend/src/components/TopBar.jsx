import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Icon = ({ name }) => (
  <span className="material-symbols-outlined">{name}</span>
);

const TopBar = ({ actionLabel = 'Nueva Cita', actionTo = '/calendar' }) => {
  const { user } = useAuth();

  return (
    <header className="flex justify-between items-center w-full px-6 py-3 sticky top-0 z-40 bg-surface border-b border-outline-variant">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
            search
          </span>
          <input
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Buscar pacientes, dueños o registros..."
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Link
          to={actionTo}
          className="bg-primary-container text-on-primary-container px-6 py-2 rounded-full text-xs font-semibold tracking-wider hover:opacity-90 transition-all"
        >
          {actionLabel}
        </Link>

        <div className="flex items-center gap-4">
          <button className="text-on-surface-variant hover:text-primary transition-colors relative">
            <Icon name="notifications" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full"></span>
          </button>

          <div className="flex items-center gap-2 border-l border-outline-variant pl-4">
            <div className="text-right">
              <p className="text-xs font-semibold text-on-surface">{user?.name || 'Admin'}</p>
              <p className="text-[10px] text-outline uppercase tracking-wider">{user?.role || 'Veterinarian'}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold text-sm border-2 border-primary/10">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
