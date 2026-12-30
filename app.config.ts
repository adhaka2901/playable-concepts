import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Everything lives in app.json. This only adds the folder the site is served from,
 * which GitHub Pages needs (/playable-concepts) and other hosts do not.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'Playable Concepts',
  slug: config.slug ?? 'playable-concepts',
  experiments: { ...config.experiments, baseUrl: process.env.SITE_FOLDER ?? '' },
});
