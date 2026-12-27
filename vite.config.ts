import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Privacy hardening for the production build: a strict Content-Security-Policy
 * that forbids every outbound connection (`connect-src 'none'`). The app never
 * sends the uploaded export anywhere — this makes the browser enforce it too.
 * Only injected at build time so Vite's dev HMR websocket keeps working.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "connect-src 'none'",
  "worker-src 'self' blob:",
  "media-src 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const privacyPlugin: Plugin = {
  name: 'deepseek-wrapped-privacy',
  apply: 'build',
  transformIndexHtml(html) {
    return html.replace(
      '<head>',
      `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="no-referrer" />`,
    );
  },
};

export default defineConfig({
  // Local export archives are not web assets. Never serve or copy public/.
  publicDir: false,
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/*.zip', '**/_analysis/**', '**/.ocean-check/**'] },
  },
  plugins: [react(), tailwindcss(), privacyPlugin],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
  worker: {
    format: 'es',
  },
});
