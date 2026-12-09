import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base relativa: funciona en GitHub Pages sin importar el nombre del repositorio.
// Las rutas usan HashRouter (/#/pokemon/pikachu), así que recargar una página nunca da 404.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
