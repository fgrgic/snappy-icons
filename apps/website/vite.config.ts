import { hextimate } from 'hextimator';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const themeCss = hextimate('#53b4e1')
  .style({ surfaceMaxChroma: 0, foregroundMaxChroma: 0 })
  .format({ as: 'css', darkMode: 'data-attribute' });

export default defineConfig({
  optimizeDeps: {
    // Local icon builds can change without a lockfile change.
    force: true,
    include: ['snappy-icons/react'],
    exclude: ['snappy-icons'],
  },
  plugins: [
    react(),
    {
      name: 'snappy-theme',
      transformIndexHtml() {
        return [{ tag: 'style', children: themeCss, injectTo: 'head' }];
      },
    },
  ],
});
