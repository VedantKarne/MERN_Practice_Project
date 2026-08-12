/**
 * features/projects/components/ProjectCard.tsx
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../../../types/project.types';
import { ROUTES } from '../../../constants/routes.constants';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { formatRelative } from '../../../utils/formatDate';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link to={ROUTES.PROJECT_DETAIL(project._id)} className="block group">
      <Card className="h-full hover:border-white/20 transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-brand-500/10 flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-4 h-4 rounded-full shadow-sm" 
              style={{ backgroundColor: project.color }} 
            />
            <h3 className="font-semibold text-lg text-slate-100 group-hover:text-brand-400 transition-colors line-clamp-1">
              {project.name}
            </h3>
          </div>
          {project.status === 'completed' && <Badge variant="success">Completed</Badge>}
          {project.status === 'archived' && <Badge variant="default">Archived</Badge>}
        </div>
        
        <p className="text-slate-400 text-sm mb-6 flex-1 line-clamp-2">
          {project.description || 'No description provided.'}
        </p>
        
        <div className="flex items-center justify-between text-xs text-slate-500 mt-auto pt-4 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>{project.members.length} member{project.members.length !== 1 && 's'}</span>
          </div>
          <span>Updated {formatRelative(project.updatedAt)}</span>
        </div>
      </Card>
    </Link>
  );
}
