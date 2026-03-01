import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import proxyHandler from './api/proxy.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());

  app.get('/api/proxy', proxyHandler);
  app.get('/proxy', proxyHandler); // Keep for backward compatibility

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
