// Runs after `vite build`: bundles src/prerender.ts for Node with Vite (so it resolves imports
// exactly like the app does), then writes every page's HTML, the 404 page, robots.txt,
// sitemap.xml and llms.txt into dist/.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const bundle = join(root, 'node_modules/.cache/prerender');

await build({
  root,
  logLevel: 'warn',
  build: { ssr: 'src/prerender.ts', outDir: bundle, emptyOutDir: true },
});
const { renderSite } = await import(pathToFileURL(join(bundle, 'prerender.js')).href);

const template = await readFile(join(dist, 'index.html'), 'utf8');
const files = renderSite(template);
for (const file of files) {
  const target = join(dist, file.path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, file.text);
}
await rm(bundle, { recursive: true, force: true });
console.log(`prerendered ${files.length} files: ${files.map((f) => f.path).join(', ')}`);
