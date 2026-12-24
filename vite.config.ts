import { defineConfig } from 'vite';
import { version } from './package.json';

export default defineConfig({ base: './', define: { __VERSAO__: JSON.stringify(version) } });
