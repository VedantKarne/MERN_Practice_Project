/**
 * pages/ProfilePage.tsx
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUpdateProfile } from '../features/users/hooks/useUpdateProfile';
import { ProfileForm } from '../features/users/components/ProfileForm';
import { Avatar } from '../components/ui/Avatar';
import { Card } from '../components/ui/Card';
import { formatDate } from '../utils/formatDate';

export function ProfilePage() {
  const { user } = useAuth();
  const { mutate: updateProfile, isPending, isSuccess } = useUpdateProfile();
  const [successMessage, setSuccessMessage] = useState('');

  if (!user) return null;

  const handleProfileSubmit = (data: Parameters<typeof updateProfile>[0]) => {
    updateProfile(data, {
      onSuccess: () => {
        setSuccessMessage('Profile updated successfully');
        setTimeout(() => setSuccessMessage(''), 3000);
      },
    });
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Your Profile</h1>
        <p className="text-sm text-slate-400">Manage your personal information and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Avatar Sidebar */}
        <div className="flex flex-col items-center gap-4 p-6 bg-surface-900 rounded-2xl border border-white/5 w-full md:w-64 shrink-0">
          <Avatar name={user.name} avatar={user.avatar} size="lg" className="w-24 h-24 text-3xl" />
          <div className="text-center">
            <h2 className="font-semibold text-slate-100">{user.name}</h2>
            <p className="text-sm text-slate-400">{user.email}</p>
          </div>
          <div className="w-full h-px bg-white/5 my-2" />
          <div className="text-xs text-slate-500 w-full flex justify-between">
            <span>Member since:</span>
            <span>{formatDate(user.createdAt)}</span>
          </div>
        </div>

        {/* Edit Form */}
        <Card className="flex-1 w-full">
          {successMessage && (
            <div className="mb-6 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
              {successMessage}
            </div>
          )}
          
          <h3 className="text-lg font-medium text-slate-200 mb-6 border-b border-white/5 pb-4">
            Edit Information
          </h3>
          
          <ProfileForm 
            user={user} 
            onSubmit={handleProfileSubmit} 
            isLoading={isPending} 
          />
        </Card>
      </div>
    </div>
  );
}
