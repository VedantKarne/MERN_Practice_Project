/**
 * layouts/AppLayout.tsx
 *
 * The main layout wrapper for authenticated pages.
 * Provides Navbar + main content area.
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-surface-950">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
