import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CalendarCheck, ClipboardList, LogOut, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded px-3 py-1.5 text-xs font-semibold transition-colors duration-100 ease-out sm:text-sm ${
      isActive
        ? 'bg-[#FDDADC]/70 text-[#780026]'
        : 'text-[#594143] hover:bg-[#FCF2EB] hover:text-[#1F1B17]'
    }`;

  return (
    <div className="min-h-screen bg-[#FFF8F5] text-[#1F1B17]">
      <header className="sticky top-0 z-30 border-b border-[#E0BEC1] bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.avif"
                alt="Dexa Ledger"
                className="h-8 w-8 rounded border border-line object-cover sm:h-9 sm:w-9"
              />
              <div>
                <span className="block font-display text-sm font-semibold text-ink">
                  Dexa Ledger
                </span>
                <span className="hidden text-[11px] text-ink-muted sm:block">
                  Portal Absensi WFH & Monitoring HRD
                </span>
              </div>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {user?.role === 'HRD_ADMIN' ? (
                <>
                  <NavLink to="/hrd/monitoring" className={navLinkClass}>
                    <ClipboardList className="h-4 w-4" />
                    Monitoring Absensi
                  </NavLink>
                  <NavLink to="/hrd/employees" className={navLinkClass}>
                    <Users className="h-4 w-4" />
                    Data Karyawan
                  </NavLink>
                </>
              ) : (
                <NavLink to="/attendance" className={navLinkClass}>
                  <CalendarCheck className="h-4 w-4" />
                  Absensi WFH
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden text-right sm:block">
              <div className="flex items-center justify-end gap-2">
                <span className="text-sm font-semibold text-ink">
                  {user?.fullName}
                </span>
                <StatusBadge
                  label={user?.role === 'HRD_ADMIN' ? 'Admin HRD' : 'Karyawan'}
                  tone={user?.role === 'HRD_ADMIN' ? 'info' : 'success'}
                />
              </div>
              <p className="text-xs text-ink-muted">
                <span className="tabular-mono">{user?.employeeCode}</span> •{' '}
                {user?.department}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              icon={<LogOut className="h-4 w-4" />}
            >
              Keluar
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E0BEC1] bg-[#FCF2EB] px-4 py-2 md:hidden">
          <nav className="flex items-center gap-1">
            {user?.role === 'HRD_ADMIN' ? (
              <>
                <NavLink to="/hrd/monitoring" className={navLinkClass}>
                  <ClipboardList className="h-3.5 w-3.5" />
                  Monitoring
                </NavLink>
                <NavLink to="/hrd/employees" className={navLinkClass}>
                  <Users className="h-3.5 w-3.5" />
                  Karyawan
                </NavLink>
              </>
            ) : (
              <NavLink to="/attendance" className={navLinkClass}>
                <CalendarCheck className="h-3.5 w-3.5" />
                Absensi WFH
              </NavLink>
            )}
          </nav>
          <span className="text-xs font-semibold text-ink sm:hidden">
            {user?.fullName}
          </span>
        </div>
      </header>

      <main className="animate-fade-in mx-auto max-w-[1280px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        {children}
      </main>
    </div>
  );
}
