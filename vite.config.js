import { defineConfig } from 'vite';

// Site estático (sem framework). Saída em dist/.
export default defineConfig({
  server: { host: 'localhost', port: 5173, strictPort: true, open: true },
  build: { outDir: 'dist', sourcemap: false },
});
