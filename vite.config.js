import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' faz os arquivos gerados usarem caminhos relativos.
// Assim o site funciona em qualquer hospedagem (Vercel, Netlify ou
// GitHub Pages, que publica dentro de uma subpasta).
export default defineConfig({
  plugins: [react()],
  base: './',
  // A biblioteca de gráficos (Recharts) é grande. Este limite só evita
  // um aviso de tamanho na hora do build; não muda o site.
  build: { chunkSizeWarningLimit: 900 },
})
