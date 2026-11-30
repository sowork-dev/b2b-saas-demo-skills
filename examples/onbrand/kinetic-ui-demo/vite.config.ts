import { defineConfig } from 'vite';
import { readdirSync, existsSync } from 'node:fs';
import mcPlugin from '@motion-canvas/vite-plugin';
import ffmpegPlugin from '@motion-canvas/ffmpeg';

// Both packages are CommonJS; under "type": "module" the default export arrives wrapped.
const motionCanvas = (mcPlugin as any).default ?? mcPlugin;
const ffmpeg = (ffmpegPlugin as any).default ?? ffmpegPlugin;

const projects = readdirSync('./src/videos')
  .map(d => `./src/videos/${d}/project.ts`)
  .filter(p => existsSync(p));

export default defineConfig({
  plugins: [motionCanvas({ project: projects }), ffmpeg()],
  // Pre-bundle every npm dependency the scenes import. Vite's startup scan cannot follow `?scene` imports,
  // so a dependency first met in a later video (qrcode via EndCard) makes it re-bundle and reload the page
  // mid-session, which breaks the editor and the headless render. Add any package your src/ui imports.
  // The JSX runtime is listed because only scenes written in JSX (e.g. smoke) pull it in.
  optimizeDeps: { include: ['qrcode', '@motion-canvas/2d/lib/jsx-dev-runtime'] },
  build: { target: 'esnext' },
  esbuild: { target: 'esnext' },
});
