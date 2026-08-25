import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    // jsdom has no window.matchMedia; ion-split-pane (app shell) needs it.
    // Resolved from this config file's own directory (not the Nx-invoked
    // cwd, which is the workspace root) so the path is stable either way.
    setupFiles: [join(import.meta.dirname, 'src/test-setup.ts')],
    // Ionic's icon lazy-loader tries to fetch SVGs in jsdom and throws benign
    // async "Invalid URL" / fetch errors when components with icons render in
    // specs. All assertions still pass; don't let these unhandled async errors
    // fail the run.
    dangerouslyIgnoreUnhandledErrors: true,
    server: { deps: { inline: [/@ionic/, /ionicons/, /@sneat/] } },
    deps: {
      optimizer: {
        web: { include: ['@ionic/angular', '@ionic/core', 'ionicons'] },
      },
    },
  },
});
