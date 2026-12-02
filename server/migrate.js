// server/migrate.js — gantikan file lama.
// Jalankan:  node migrate.js
// - Database belum ada  -> dibuat dari nol (untuk laptop teman).
// - Database sudah ada  -> dibackup dulu, tabel/kolom yang kurang ditambahkan. Aman dijalankan berulang.
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'aduanwarga.db');

if (fs.existsSync(DB_PATH)) {
  const backup = DB_PATH + '.bak-' + Date.now();
  fs.copyFileSync(DB_PATH, backup);
  console.log('Backup dibuat:', backup);
} else {
  console.log('Database belum ada, membuat baru:', DB_PATH);
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

/* ───────────── Tabel dasar (dibuat hanya kalau belum ada) ───────────── */
db.exec(`
CREATE TABLE IF NOT EXISTS kategori (
  id_kategori            TEXT PRIMARY KEY,
  label_kategori         TEXT NOT NULL,
  dinas_penanggung_jawab TEXT NOT NULL,
  warna_tema             TEXT
);

CREATE TABLE IF NOT EXISTS pelapor (
  id_pelapor    INTEGER PRIMARY KEY AUTOINCREMENT,
  nik           TEXT UNIQUE NOT NULL,
  nama          TEXT NOT NULL,
  avatar_tone   TEXT,
  alamat        TEXT,
  latitude      REAL,
  longitude     REAL,
  status_aktif  INTEGER DEFAULT 1,
  username      TEXT,
  password_hash TEXT
);

CREATE TABLE IF NOT EXISTS aduan (
  id_aduan        TEXT PRIMARY KEY,
  id_pelapor      INTEGER NOT NULL,
  id_kategori     TEXT NOT NULL,
  topik           TEXT NOT NULL,
  deskripsi       TEXT,
  lokasi_kejadian TEXT,
  status          TEXT CHECK(status IN ('Verifikasi', 'Diproses', 'Selesai')) DEFAULT 'Verifikasi',
  tanggal_aduan   DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_arsip        INTEGER DEFAULT 0,
  FOREIGN KEY (id_pelapor)  REFERENCES pelapor(id_pelapor)   ON DELETE CASCADE,
  FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS survei_kepuasan (
  id_survei      INTEGER PRIMARY KEY AUTOINCREMENT,
  id_pelapor     INTEGER,
  skor           INTEGER CHECK(skor BETWEEN 1 AND 5),
  label_kepuasan TEXT,
  emoji          TEXT,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_pelapor) REFERENCES pelapor(id_pelapor) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS cctv_publik (
  id_cctv        TEXT PRIMARY KEY,
  nama_kamera    TEXT NOT NULL,
  lokasi_detail  TEXT,
  dinas_pengampu TEXT,
  status_online  INTEGER DEFAULT 1,
  kondisi_arus   TEXT
);

CREATE TABLE IF NOT EXISTS progres_aduan (
  id_progres         INTEGER PRIMARY KEY AUTOINCREMENT,
  id_aduan           TEXT NOT NULL,
  status_tahapan     TEXT NOT NULL,
  persentase_progres INTEGER CHECK(persentase_progres BETWEEN 0 AND 100),
  catatan_petugas    TEXT,
  updated_at         DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_aduan) REFERENCES aduan(id_aduan) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS media_aduan (
  id_media         INTEGER PRIMARY KEY AUTOINCREMENT,
  id_aduan         TEXT NOT NULL,
  tipe_media       TEXT CHECK(tipe_media IN ('foto_sebelum', 'foto_sesudah', 'video')),
  url_file         TEXT NOT NULL,
  keterangan_media TEXT,
  FOREIGN KEY (id_aduan) REFERENCES aduan(id_aduan) ON DELETE CASCADE
);
`);

/* ───────────── Kolom tambahan (untuk database lama maupun baru) ───────────── */
const kolom = (t) => db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
const tambah = (t, k, tipe) => { if (!kolom(t).includes(k)) db.exec(`ALTER TABLE ${t} ADD COLUMN ${k} ${tipe}`); };

tambah('pelapor', 'username', 'TEXT');
tambah('pelapor', 'password_hash', 'TEXT');
tambah('pelapor', 'foto_url', 'TEXT');
tambah('cctv_publik', 'stream_path', 'TEXT'); // nama path stream di MediaMTX; kosong = belum terhubung
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_pelapor_username ON pelapor(username)');

/* ───────────── Data awal (hanya kalau tabelnya masih kosong) ───────────── */
if (db.prepare('SELECT COUNT(*) AS n FROM kategori').get().n === 0) {
  const ins = db.prepare('INSERT INTO kategori (id_kategori, label_kategori, dinas_penanggung_jawab, warna_tema) VALUES (?, ?, ?, ?)');
  [['INF', 'Infrastruktur', 'Dinas PUPR', '#2563eb'], ['PKR', 'Parkir Liar', 'Dishub', '#4f46e5'],
   ['PND', 'Pendidikan', 'Disdik', '#059669'], ['KBR', 'Kebersihan', 'DLH', '#d97706']].forEach((k) => ins.run(...k));
  console.log('Kategori bawaan diisi.');
}
if (db.prepare('SELECT COUNT(*) AS n FROM cctv_publik').get().n === 0) {
  const ins = db.prepare('INSERT INTO cctv_publik (id_cctv, nama_kamera, lokasi_detail, dinas_pengampu, status_online) VALUES (?, ?, ?, ?, 0)');
  [['CAM-01', 'CAM-01 · Pasar Sentral', 'Pasar Sentral', 'Dishub'],
   ['CAM-02', 'CAM-02 · SDN 03 Melati', 'SDN 03 Melati', 'Disdik'],
   ['CAM-03', 'CAM-03 · Perempatan', 'Perempatan', 'Dishub'],
   ['CAM-04', 'CAM-04 · Simpang Sudirman', 'Persimpangan utama', 'Dishub']].forEach((c) => ins.run(...c));
  console.log('Daftar CCTV bawaan diisi (offline sampai stream_path diisi).');
}

console.log('Selesai. Tabel:', db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((t) => t.name).join(', '));