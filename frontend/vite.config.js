import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import shop from './api/shop.js';

// Local development uses exactly the same read-only handler as Vercel.
// STRIPE_SECRET_KEY is a server process environment variable, never VITE_*.
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'drem-mel-shop-dev-api',
      configureServer(server) {
        server.middlewares.use('/api/shop', (req, res) => {void shop(req, res);});
      }
    }
  ]
});
