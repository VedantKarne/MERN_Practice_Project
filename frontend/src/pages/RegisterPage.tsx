/**
 * pages/RegisterPage.tsx
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { RegisterForm } from '../features/auth/components/RegisterForm';
import { Card } from '../components/ui/Card';
import { ROUTES } from '../constants/routes.constants';

export function RegisterPage() {
  return (
    <div className="w-full animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Create an account</h1>
        <p className="text-slate-400">Join TaskFlow to start managing your projects</p>
      </div>

      <Card padding="lg">
        <RegisterForm />
      </Card>

      <p className="mt-8 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-medium text-brand-400 hover:text-brand-300 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
