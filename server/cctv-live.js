// server/cctv-live.js
// Pasang di server/index.js, di bagian PUBLIK (setelah app.get('/api/cctv', ...)):
//
//   require('./cctv-live')(app, db);
//
// Butuh Node 22+ (fetch bawaan). MediaMTX bersifat opsional: kalau belum jalan,
// semua kamera dianggap offline dan app menampilkan "Perangkat belum terhubung".

const HLS_BASE = process.env.MEDIAMTX_HLS || 'http://localhost:8888';
const MTX_API = process.env.MEDIAMTX_API || 'http://localhost:9997';

module.exports = function pasangCctvLive(app, db) {
  // Tambah kolom stream_path kalau belum ada (aman dijalankan berulang)
  const cols = db.prepare('PRAGMA table_info(cctv_publik)').all().map((c) => c.name);
  if (!cols.includes('stream_path')) {
    db.exec('ALTER TABLE cctv_publik ADD COLUMN stream_path TEXT');
    console.log('Kolom stream_path ditambahkan ke tabel cctv_publik.');
  }

  async function livePaths() {
    try {
      const r = await fetch(`${MTX_API}/v3/paths/list`, { signal: AbortSignal.timeout(2000) });
      const j = await r.json();
      return new Set(j.items.filter((p) => p.ready).map((p) => p.name));
    } catch {
      return new Set(); // MediaMTX belum jalan
    }
  }

  app.get('/api/cctv/live', async (_, res) => {
    const live = await livePaths();
    const cameras = db.prepare('SELECT * FROM cctv_publik').all().map(({ stream_path, ...c }) => ({
      ...c,
      online: !!stream_path && live.has(stream_path),
      hlsUrl: stream_path ? `${HLS_BASE}/${stream_path}/index.m3u8` : null,
    }));
    res.json({ terhubung: cameras.some((c) => c.online), cameras });
  });
};

// Contoh mendaftarkan kamera (setelah MediaMTX punya path 'cam01'):
//   UPDATE cctv_publik SET stream_path = 'cam01' WHERE id_cctv = 1;
//
// Contoh mediamtx.yml:
//   paths:
//     cam01:
//       source: rtsp://admin:password@192.168.1.10:554/stream1
//       sourceOnDemand: yes