/**
 * pages/LoginPage.tsx
 *
 * Page component that wraps the LoginForm.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { LoginForm } from '../features/auth/components/LoginForm';
import { Card } from '../components/ui/Card';
import { ROUTES } from '../constants/routes.constants';

export function LoginPage() {
  return (
    <div className="w-full animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
        <p className="text-slate-400">Sign in to your account to continue</p>
      </div>

      <Card padding="lg">
        <LoginForm />
      </Card>

      <p className="mt-8 text-center text-sm text-slate-400">
        Don't have an account?{' '}
        <Link
          to={ROUTES.REGISTER}
          className="font-medium text-brand-400 hover:text-brand-300 transition-colors"
        >
          Create one now
        </Link>
      </p>
    </div>
  );
}
