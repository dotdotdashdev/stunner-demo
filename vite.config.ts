import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import localTsconfig from './tsconfig.app.local.json' with { type: 'json' };

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const appNodeModules = path.resolve(rootDir, 'node_modules');
const localStunnerRoot = path.resolve(rootDir, '../stunner');

export default defineConfig(({ command, mode, isPreview }) => {
  const useLocalStunner = command === 'serve' && mode === 'stunner-local' && isPreview !== true;
  const localAliases = useLocalStunner
    ? Object.entries(localTsconfig.compilerOptions.paths).map(([specifier, [target]]) => {
        if (specifier.endsWith('/*')) {
          return { find: specifier.slice(0, -2), replacement: path.resolve(rootDir, target.slice(0, -2)) };
        }
        return { find: new RegExp(`^${specifier}$`), replacement: path.resolve(rootDir, target) };
      })
    : [];

  return {
    plugins: [react(), basicSsl()],
    server: {
      fs: {
        allow: useLocalStunner ? [rootDir, realpathSync(localStunnerRoot)] : [rootDir],
      },
      host: true,
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      alias: [
        ...localAliases,
        { find: 'react', replacement: path.resolve(appNodeModules, 'react') },
        { find: 'react-dom', replacement: path.resolve(appNodeModules, 'react-dom') },
        { find: 'react/jsx-runtime', replacement: path.resolve(appNodeModules, 'react/jsx-runtime.js') },
        { find: 'react/jsx-dev-runtime', replacement: path.resolve(appNodeModules, 'react/jsx-dev-runtime.js') },
      ],
    },
  };
});
