/**
 * features/auth/components/RegisterForm.tsx
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { useRegister } from '../hooks/useRegister';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const { mutate: registerUser, isPending, error } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    registerUser(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {error && (
        <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
          {error.response?.data?.message || 'Registration failed. Please try again.'}
        </div>
      )}

      <Input
        id="name"
        type="text"
        label="Full Name"
        placeholder="Jane Doe"
        {...register('name')}
        error={errors.name?.message}
        autoComplete="name"
      />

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
        autoComplete="new-password"
      />

      <Button type="submit" className="w-full" isLoading={isPending}>
        Create account
      </Button>
    </form>
  );
}
