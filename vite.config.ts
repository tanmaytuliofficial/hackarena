import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { getAggregatedRadarFeed } from './shared/radarAggregator.ts';

function localRadarApiPlugin(): Plugin {
  return {
    name: 'local-radar-api',
    configureServer(server) {
      server.middlewares.use('/api/radar', async (req, res) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const forceRefresh = url.searchParams.get('refresh') === '1';
          const data = await getAggregatedRadarFeed(forceRefresh);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Radar aggregation failed',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localRadarApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
