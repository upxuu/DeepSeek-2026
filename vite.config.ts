import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Only the sandboxed, static visit page can contact Umami. The report never
// runs a remote script or passes a URL, file, or other state to that frame.
const visitPage = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="referrer" content="no-referrer">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src https://stats.upxuu.com/script.js; connect-src https://stats.upxuu.com/api/send; base-uri 'none'; form-action 'none'">
    <title>DeepSeek Wrapped 2026 · 星海回声</title>
    <script defer src="https://stats.upxuu.com/script.js" data-website-id="d05fd64c-e9e2-4582-ab78-f5a8afbdfb8f" data-do-not-track="true" data-exclude-search="true" data-exclude-hash="true"></script>
  </head>
</html>`;

// Build only: Vite's development websocket needs connect-src.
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
  "frame-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const privacyPlugin: Plugin = {
  name: 'deepseek-wrapped-privacy',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'visit.html', source: visitPage });
  },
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
