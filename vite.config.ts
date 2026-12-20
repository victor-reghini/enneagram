import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Em `npm run dev` não existe Netlify Dev: este middleware executa as
// Netlify Functions (netlify/functions/*.ts) direto no servidor do Vite.
const FUNCTIONS: Record<string, string> = {
  '/api/results': '/netlify/functions/results.ts',
};

function localApi(): Plugin {
  return {
    name: 'local-netlify-functions',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const modPath = FUNCTIONS[url.pathname];
        if (!url.pathname.startsWith('/api/')) return next();
        if (!modPath) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Not found' }));
          return;
        }

        // Disponibiliza o .env (sem prefixo) para a função, como na Netlify.
        for (const [k, v] of Object.entries(loadEnv('development', process.cwd(), ''))) {
          process.env[k] = v;
        }

        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(Buffer.from(c)));
        req.on('end', async () => {
          try {
            const mod = await server.ssrLoadModule(modPath);
            const result = await mod.handler({
              httpMethod: req.method ?? 'GET',
              body: Buffer.concat(chunks).toString('utf-8') || null,
              headers: req.headers,
              queryStringParameters: Object.fromEntries(url.searchParams.entries()),
            });
            res.statusCode = result.statusCode ?? 200;
            for (const [k, v] of Object.entries(result.headers ?? {})) res.setHeader(k, String(v));
            res.end(result.body ?? '');
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal error' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApi()],
});
