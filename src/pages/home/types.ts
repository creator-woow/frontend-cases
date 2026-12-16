import { RoutingPath } from 'shared/config';

export interface Project {
  title: string;
  description: string;
  path: RoutingPath;
  sourcePath: string;
  preview: string;
}
