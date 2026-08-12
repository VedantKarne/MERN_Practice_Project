/**
 * features/auth/components/LoginForm.tsx
 *
 * WHY REACT HOOK FORM + ZOD:
 * Traditional controlled inputs require manually managing state (useState for
 * every field), handling onChange events, and writing custom validation logic.
 *
 * React Hook Form uses uncontrolled inputs under the hood for better performance
 * (no re-renders on every keystroke). Zod provides schema-based validation
 * identical to what we use on the backend.
 *
 * The `zodResolver` connects the two: it tells React Hook Form to use our Zod
 * schema to validate the form before calling the submit handler.
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { useLogin } from '../hooks/useLogin';

// Define the schema. Notice it matches the backend login schema.
const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { mutate: login, isPending, error } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* 
        If the server returns an error (e.g. invalid credentials), we display it here.
        This is separate from Zod validation errors which appear under each input.
      */}
      {error && (
        <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
          {error.response?.data?.message || 'Login failed. Please try again.'}
        </div>
      )}

      <Input
        id="email"
        type="email"
        label="Email address"
        placeholder="you@example.com"
        {...register('email')}
        error={errors.email?.message}
        autoComplete="email"
      />

      <Input
        id="password"
        type="password"
        label="Password"
        placeholder="••••••••"
        {...register('password')}
        error={errors.password?.message}
        autoComplete="current-password"
      />

      <Button type="submit" className="w-full" isLoading={isPending}>
        Sign in
      </Button>
    </form>
  );
}
