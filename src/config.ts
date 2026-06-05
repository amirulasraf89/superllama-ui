/**
 * Konfigurasi API base URL untuk frontend SuperLlama.
 *
 * SEMASA DEV (npm run dev) — VITE_API_BASE biasanya kosong,
 *   jadi semua request guna URL relatif → diuruskan oleh Vite dev proxy
 *   ATAU oleh Express middleware yang sama (sebab Vite middleware mode).
 *
 * SEMASA PROD (Netlify) — set env var di Netlify dashboard:
 *   VITE_API_BASE = https://api-superllama.merakistore.app
 *
 *   Semua request akan pergi terus ke tunnel anda, melangkau Netlify.
 *   Ini PENTING kerana Netlify ada had timeout 26 saat yang akan
 *   bunuh respons SSE/streaming yang panjang.
 *
 * CARA TUKAR:
 *   1. Di Netlify dashboard → Site settings → Environment variables
 *   2. Tambah: VITE_API_BASE = https://your-tunnel.example.com
 *   3. Trigger rebuild (Clear cache and deploy site)
 */

// Buang trailing slash supaya tak jadi double slash
const rawBase = (import.meta.env.VITE_API_BASE as string) || '';
export const API_BASE = rawBase.replace(/\/$/, '');

/**
 * Bina URL penuh untuk endpoint API.
 * @param path - cth: "/api/chat", "/api/health"
 * @returns URL penuh untuk fetch()
 *
 * Contoh:
 *   apiUrl('/api/chat') → "https://api-superllama.merakistore.app/api/chat"
 *   apiUrl('/api/chat') → "/api/chat"  (jika VITE_API_BASE kosong)
 */
export function apiUrl(path: string): string {
  if (!path.startsWith('/')) path = '/' + path;
  return `${API_BASE}${path}`;
}

// Log untuk debug — boleh tengok dalam browser console
if (typeof window !== 'undefined') {
  console.log(`🌐 API_BASE = "${API_BASE || '(relative)'}"`);
}