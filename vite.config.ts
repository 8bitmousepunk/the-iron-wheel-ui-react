import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

export default defineConfig(({ mode }) => {
  const environment = fileURLToPath(
    new URL(
      `./src/environments/environment${mode === 'emulator' ? '.local' : ''}.ts`,
      import.meta.url,
    ),
  );
  if (!existsSync(environment))
    throw new Error(
      'Supply authorized production settings in src/environments/environment.ts or use emulator mode.',
    );
  const iconDirectory = new URL('./public/icons/', import.meta.url);
  const iconMarkup = Object.fromEntries(
    readdirSync(iconDirectory)
      .filter((name) => name.endsWith('.svg'))
      .map((name) => [`/icons/${name}`, readFileSync(new URL(name, iconDirectory), 'utf8')]),
  );
  return {
    define: { __ICON_MARKUP__: JSON.stringify(iconMarkup) },
    plugins: [react()],
    resolve: { alias: { '@environment': environment } },
    server: { host: '127.0.0.1', port: 4200, strictPort: true },
    build: { outDir: 'dist' },
    test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] },
  };
});
