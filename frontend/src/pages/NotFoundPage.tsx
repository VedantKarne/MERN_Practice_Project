/**
 * pages/NotFoundPage.tsx
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ROUTES } from '../constants/routes.constants';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-950 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
      <div className="text-brand-500 font-mono text-9xl font-bold mb-4 opacity-50">404</div>
      <h1 className="text-3xl font-bold text-white mb-4">Page not found</h1>
      <p className="text-slate-400 max-w-md mb-8">
        Sorry, we couldn't find the page you're looking for. It might have been removed or you may have mistyped the address.
      </p>
      <Link to={ROUTES.HOME}>
        <Button size="lg">Go back home</Button>
      </Link>
    </div>
  );
}
