import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {motionLabSourcePlugin} from './motionLabSourcePlugin.ts';
export default defineConfig({plugins:[react(),tailwind(),motionLabSourcePlugin()],base:'./',build:{rollupOptions:{input:'motion-lab.html'}}});

