/**
 * features/users/components/ProfileForm.tsx
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { User } from '../../../types/auth.types';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  bio: z.string().max(200, 'Bio cannot exceed 200 characters').optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  user: User;
  onSubmit: (data: ProfileFormData) => void;
  isLoading: boolean;
}

export function ProfileForm({ user, onSubmit, isLoading }: ProfileFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      bio: user.bio,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        id="name"
        label="Full Name"
        {...register('name')}
        error={errors.name?.message}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bio" className="text-sm font-medium text-slate-300">
          Bio
        </label>
        <textarea
          id="bio"
          rows={4}
          className="w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none"
          placeholder="Tell your team a bit about yourself..."
          {...register('bio')}
        />
        {errors.bio && <p className="text-xs text-red-400">{errors.bio.message}</p>}
      </div>

      <div className="pt-2">
        <Button type="submit" isLoading={isLoading} disabled={!isDirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
