import { FC } from 'react';

import { Project } from '../types';
import { ProjectCard } from './project-card';

interface ProjectListProps {
  projects: Project[];
  hasLead?: boolean;
}

export const ProjectList: FC<ProjectListProps> = ({ projects, hasLead }) => (
  <ul className='grid gap-x-8 gap-y-12 md:grid-cols-2'>
    {projects.map((project, index) => (
      <ProjectCard
        key={project.path}
        project={project}
        isLead={hasLead && index === 0}
      />
    ))}
  </ul>
);
