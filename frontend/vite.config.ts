import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // បញ្ជូន /api ទៅ Express backend (មិនចាំបាច់ប្រើ cors)
    proxy: { '/api': 'http://localhost:4000' },
  },
});
