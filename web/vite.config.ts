import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

// Browser storage belongs to one exact address, so the port must never change on its own.
const address = { port: 5317, strictPort: true }

export default defineConfig({ plugins: [solid(), tailwindcss()], server: address, preview: address })
