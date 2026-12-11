import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif|gif)$/i;

const MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
};

function speakerWallPlugin() {
  const virtualModuleId = 'virtual:speaker-wall';
  const resolvedVirtualId = '\0' + virtualModuleId;
  const wallDir = path.resolve(__dirname, 'src/assets/testimonials');
  let isBuild = false;

  return {
    name: 'speaker-wall-assets',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualId;
      return null;
    },
    load(id) {
      if (id !== resolvedVirtualId) return null;
      if (!fs.existsSync(wallDir)) {
        return 'export default [];';
      }

      const files = fs
        .readdirSync(wallDir)
        .filter((f) => IMAGE_EXT_RE.test(f) && !f.startsWith('.'));

      if (!isBuild) {
        const devEntries = files.map((filename) => ({
          filename,
          url: '/__speaker-wall-media/' + encodeURIComponent(filename),
        }));
        return `export default ${JSON.stringify(devEntries)};`;
      }

      // Production build: emit URL-safe slugified asset filenames with content hashes
      const lines = files.map((filename) => {
        const ext = path.extname(filename).toLowerCase();
        const base = path
          .basename(filename, path.extname(filename))
          .normalize('NFKD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'spotlight';
        const refId = this.emitFile({
          type: 'asset',
          name: `wall-${base}${ext}`,
          source: fs.readFileSync(path.join(wallDir, filename)),
        });
        return `{ filename: ${JSON.stringify(filename)}, url: import.meta.ROLLUP_FILE_URL_${refId} }`;
      });

      return `export default [\n  ${lines.join(',\n  ')}\n];`;
    },
    configureServer(server) {
      // Serve raw image bytes cleanly even when filenames contain spaces, parentheses, or accents
      server.middlewares.use('/__speaker-wall-media/', (req, res, next) => {
        try {
          const cleanUrl = (req.url || '').split('?')[0].replace(/^\/+/, '');
          const decodedName = decodeURIComponent(cleanUrl);
          if (!decodedName || decodedName.includes('..') || decodedName.includes('/') || decodedName.includes('\\')) {
            return next();
          }
          const fullPath = path.join(wallDir, decodedName);
          if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }
          const ext = path.extname(fullPath).toLowerCase();
          res.setHeader('Content-Type', MIME_MAP[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-cache');
          fs.createReadStream(fullPath).pipe(res);
        } catch {
          next();
        }
      });

      // Hot-reload Speaker Wall automatically when images are added, renamed, or deleted
      const invalidateWall = (changedPath) => {
        if (changedPath && path.resolve(changedPath).startsWith(wallDir)) {
          const mod = server.moduleGraph.getModuleById(resolvedVirtualId);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        }
      };
      server.watcher.on('add', invalidateWall);
      server.watcher.on('unlink', invalidateWall);
    },
  };
}

export default defineConfig({
  plugins: [react(), speakerWallPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    historyApiFallback: true,
  },
});
