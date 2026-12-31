import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

// Settings in browser storage belong to one exact address, so the port must never change on its own.
// Requests to /api go to the ASP.NET server, so the browser sees a single site and needs no CORS.
const address = { port: 5317, strictPort: true, proxy: { '/api': 'http://localhost:5318' } }

export default defineConfig({ plugins: [solid(), tailwindcss()], server: address, preview: address })
