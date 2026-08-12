/**
 * components/Navbar.tsx
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLogout } from '../features/auth/hooks/useLogout';
import { Avatar } from './ui/Avatar';
import { Button } from './ui/Button';
import { ROUTES } from '../constants/routes.constants';

export function Navbar() {
  const { user } = useAuth();
  const { mutate: logout, isPending } = useLogout();
  const location = useLocation();

  const navLinks = [
    { to: ROUTES.DASHBOARD, label: 'Dashboard' },
    { to: ROUTES.PROJECTS, label: 'Projects' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-surface-900/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link
          to={ROUTES.DASHBOARD}
          className="flex items-center gap-2.5 text-lg font-bold text-white"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-500/30">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          TaskFlow
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? 'bg-brand-500/15 text-brand-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <Link to={ROUTES.PROFILE} className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-white/5 transition-colors">
            <Avatar name={user?.name ?? 'U'} avatar={user?.avatar} size="sm" />
            <span className="hidden sm:block text-sm font-medium text-slate-300">
              {user?.name}
            </span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            isLoading={isPending}
          >
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
