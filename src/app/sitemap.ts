import type { MetadataRoute } from 'next';
import { PROBLEMS } from '@/data/problems';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/what-is-system-design`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/learn`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${siteUrl}/discussions`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/profile`, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const problemRoutes: MetadataRoute.Sitemap = PROBLEMS.map((problem) => ({
    url: `${siteUrl}/problems/${problem.slug}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...problemRoutes];
}
