/**
 * pages/DashboardPage.tsx
 *
 * Overview page showing the user's projects.
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../features/projects/hooks/useProjects';
import { ProjectCard } from '../features/projects/components/ProjectCard';
import { Button } from '../components/ui/Button';
import { PageLoader } from '../components/ui/Spinner';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants';

export function DashboardPage() {
  const { user } = useAuth();
  const { data: projects, isLoading, error } = useProjects();

  if (isLoading) return <PageLoader />;
  if (error) return <div className="text-red-400">Failed to load dashboard data.</div>;

  const activeProjects = projects?.filter(p => p.status === 'active') || [];
  const recentProjects = [...(projects || [])].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  ).slice(0, 3);

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-brand-500/10 to-violet-500/10 border border-white/5 rounded-2xl p-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name.split(' ')[0]}! 👋
          </h1>
          <p className="text-slate-400">
            You have <strong className="text-slate-200">{activeProjects.length} active projects</strong>.
          </p>
        </div>
        <Link to={ROUTES.PROJECTS}>
          <Button size="lg">View all projects</Button>
        </Link>
      </div>

      {/* Recent Projects */}
      <div>
        <h2 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Recently Updated
        </h2>
        
        {recentProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProjects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
            <p className="text-slate-400 mb-4">You don't have any projects yet.</p>
            <Link to={ROUTES.PROJECTS}>
              <Button>Create your first project</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
