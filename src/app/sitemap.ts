import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';
import { TIMER_REGISTRY, slugFor } from '@/lib/timer-registry';
import { CLASSROOM_PAGES } from '@/lib/classroom-registry';
import { SCENE_PAGES } from '@/lib/scene-registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  // Real last content-change dates (from git history). Never stamp new Date()
  // on every build — a URL only looks fresh when its content actually changed.
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: '2026-08-09',
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/pomodoro`,
      lastModified: '2025-08-22',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/hiit`,
      lastModified: '2025-09-05',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/timer/custom`,
      lastModified: '2025-08-21',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/classroom-timer-with-music`,
      lastModified: '2026-08-09',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/timer/30-seconds-music`,
      lastModified: '2026-08-09',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tabata-timer-with-music`,
      lastModified: '2026-08-09',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/ambient-noise-mixer`,
      lastModified: '2026-12-23',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/adhd-pomodoro-timer`,
      lastModified: '2026-12-25',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/intermittent-fasting-timer`,
      lastModified: '2026-12-25',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/lofi-pomodoro`,
      lastModified: '2026-12-25',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/charades-word-generator`,
      lastModified: '2026-12-25',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/help`,
      lastModified: '2025-08-21',
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: '2025-08-21',
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: '2025-08-21',
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Timer pages derive from the registry: adding an entry publishes the URL,
  // removing one drops it from the sitemap.
  const timerPages: MetadataRoute.Sitemap = TIMER_REGISTRY.map((entry) => ({
    url: `${baseUrl}/timer/${slugFor(entry.minutes)}`,
    lastModified: entry.lastModified,
    changeFrequency: 'monthly' as const,
    priority:
      entry.minutes === 25
        ? 0.9
        : entry.minutes === 10 || entry.minutes === 15 || entry.minutes === 30
          ? 0.8
          : 0.7,
  }));

  const classroomPages: MetadataRoute.Sitemap = CLASSROOM_PAGES.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const scenePages: MetadataRoute.Sitemap = SCENE_PAGES.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: 'monthly' as const,
    priority: page.seasonalParams ? 0.72 : 0.76,
  }));

  return [...staticPages, ...timerPages, ...classroomPages, ...scenePages];
}
