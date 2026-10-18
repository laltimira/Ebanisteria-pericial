import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { apiRouter, apifyRouter, wallapopRouter } from './src/server/routes.ts';
import { refreshWallapopCategoryCatalog } from './src/server/wallapopCatalog.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Mount API endpoints
app.use('/api/peritaje', apiRouter);
app.use('/api/apify', apifyRouter);
app.use('/api/wallapop', wallapopRouter);

const refreshWallapopCatalogInBackground = () => {
  for (const language of ['ca', 'es', 'en'] as const) {
    void refreshWallapopCategoryCatalog(language).catch((error) => {
      console.warn(`No s’ha pogut actualitzar el catàleg de Wallapop (${language}):`, error?.message || error);
    });
  }
};
refreshWallapopCatalogInBackground();
const catalogRefreshTimer = setInterval(refreshWallapopCatalogInBackground, 24 * 60 * 60 * 1000);
catalogRefreshTimer.unref();

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (err) {
      console.error('Error starting Vite middleware:', err);
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Ebanista Pericial escuchando en puerto ${PORT}`);
  });
}

startServer();
