// Builds the site for GitHub Pages, which serves it from https://<user>.github.io/<repository>/.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';

const folder = process.env.SITE_FOLDER ?? '/playable-concepts';
const result = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--clear'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, SITE_FOLDER: folder },
});
if (result.status !== 0) process.exit(result.status ?? 1);

// GitHub Pages only knows real files. Give each concept a page, so its link opens and refreshes normally.
mkdirSync('dist/concept', { recursive: true });
for (const entry of readdirSync('src/concepts', { withFileTypes: true })) {
  if (entry.isDirectory()) copyFileSync('dist/index.html', `dist/concept/${entry.name}.html`);
}
// Any other address opens the app too, which then offers the way back to the map.
copyFileSync('dist/index.html', 'dist/404.html');
console.log(`Ready for GitHub Pages at ${folder}/`);
