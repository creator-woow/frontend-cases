import { MetadataRoute } from 'next';

import { RoutingPath, SITE_URL } from 'shared/config';

export const dynamic = 'force-static';

const PATHS = [
  RoutingPath.Root,
  RoutingPath.Table,
  RoutingPath.Import,
  RoutingPath.Planner,
  RoutingPath.Sensors,
  RoutingPath.Chat,
];

const sitemap = (): MetadataRoute.Sitemap =>
  PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));

export default sitemap;
