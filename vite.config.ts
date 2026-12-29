import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'cache-static-aistudio-media',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            if (
              urlPath.startsWith('/assets/aistudio/') &&
              /\.(wav|m4a|mp3|ogg|mp4|webm|png|jpe?g|webp|gif|svg)$/i.test(urlPath)
            ) {
              const cacheHeader = 'public, max-age=3600';
              const origSetHeader = res.setHeader.bind(res);
              res.setHeader = ((name: string, value: number | string | readonly string[]) => {
                if (name.toLowerCase() === 'cache-control') {
                  return origSetHeader(name, cacheHeader);
                }
                return origSetHeader(name, value);
              }) as typeof res.setHeader;
              const origWriteHead = res.writeHead.bind(res);
              res.writeHead = ((
                statusCode: number,
                statusMessage?: unknown,
                headers?: unknown,
              ) => {
                origSetHeader('Cache-Control', cacheHeader);
                if (typeof statusMessage === 'object' && statusMessage !== null) {
                  const hdrs = { ...(statusMessage as Record<string, unknown>) };
                  for (const key of Object.keys(hdrs)) {
                    if (key.toLowerCase() === 'cache-control') delete hdrs[key];
                  }
                  hdrs['Cache-Control'] = cacheHeader;
                  return origWriteHead(statusCode, hdrs as never);
                }
                if (typeof headers === 'object' && headers !== null) {
                  const hdrs = { ...(headers as Record<string, unknown>) };
                  for (const key of Object.keys(hdrs)) {
                    if (key.toLowerCase() === 'cache-control') delete hdrs[key];
                  }
                  hdrs['Cache-Control'] = cacheHeader;
                  return origWriteHead(statusCode, statusMessage as string, hdrs as never);
                }
                return origWriteHead(statusCode, statusMessage as never, headers as never);
              }) as typeof res.writeHead;
            }
            next();
          });
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
