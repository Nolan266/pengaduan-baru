// src/api.js  (timpa isi file yang sudah ada)
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const PORT = 3000;

function defaultUrl() {
  // 1) Bisa dipaksa lewat env, mis. EXPO_PUBLIC_API_URL=http://localhost:3000
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  // 2) Web: backend ada di host yang sama dengan halaman web
  if (Platform.OS === 'web') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost'; // window tidak ada saat static render
    return `http://${host}:${PORT}`;
  }
  // 3) HP (Expo Go): pakai IP laptop yang menjalankan expo start
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || 'localhost'}:${PORT}`;
}

export const API_URL = defaultUrl();

/* Token login. Diisi otomatis oleh login() di bawah.
   Kalau login kamu jalan lewat auth.js, panggil setToken(token) di sana setelah login berhasil
   dan setToken(null) saat logout. CCTV sendiri publik, tidak butuh token. */
let token = null;
export const setToken = (t) => { token = t; };
export const getToken = () => token;

async function j(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  let r;
  try {
    r = await fetch(API_URL + path, { ...opts, headers });
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Cek koneksi dan alamat API_URL.');
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.error || 'Gagal terhubung ke server');
    err.status = r.status;
    throw err;
  }
  return data;
}

const jsonBody = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

/* ───────────── Publik ───────────── */
export const getKategori = () => j('/api/kategori');
export const getCctv = () => j('/api/cctv');           // array lama dari tabel cctv_publik
export const getCctvLive = () => j('/api/cctv/live');  // { terhubung, cameras: [...] }

/* ───────────── Register & login ───────────── */
export const register = ({ nik, nama, username, password }) =>
  j('/api/register', jsonBody('POST', { nik, nama, username, password }));

export async function login(username, password) {
  const res = await j('/api/login', jsonBody('POST', { username, password }));
  setToken(res.token);
  return res; // { token, pelapor }
}

/* ───────────── Warga ───────────── */
export const getMe = () => j('/api/me');
export const getPelapor = () => getMe(); // nama lama
export const updateMe = ({ nama, alamat }) => j('/api/me', jsonBody('PATCH', { nama, alamat }));
export const gantiPassword = ({ password_lama, password_baru }) =>
  j('/api/me/password', jsonBody('POST', { password_lama, password_baru }));
export const hapusFotoProfil = () => j('/api/me/foto', { method: 'DELETE' });

// File lokal -> FormData (web butuh Blob, native cukup {uri,name,type})
async function appendFile(form, field, file) {
  const name = file.name || `${field}-${Date.now()}`;
  const type = file.type || (file.kind === 'video' ? 'video/mp4' : 'image/jpeg');
  if (Platform.OS === 'web') {
    const blob = await (await fetch(file.uri)).blob();
    form.append(field, blob, name);
  } else {
    form.append(field, { uri: file.uri, name, type });
  }
}

export async function uploadFotoProfil(file) {
  const f = new FormData();
  await appendFile(f, 'file', file);
  return j('/api/me/foto', { method: 'POST', body: f }); // { foto_url }
}

// Bisa dipanggil getAduan(status) atau getAduan(idPelapor, status) (bentuk lama)
export const getAduan = (a, b) => {
  const status = b !== undefined ? b : typeof a === 'string' ? a : undefined;
  return j(`/api/aduan${status ? `?status=${encodeURIComponent(status)}` : ''}`);
};
export const getProgres = (idAduan) => j(`/api/aduan/${idAduan}/progres`);
export const getNotifikasi = () => j('/api/notifikasi'); // argumen idPelapor (lama) diabaikan

// buatAduan(data, media) lama, atau buatAduan(data, [fotos], video) baru
export async function buatAduan({ id_kategori, topik, deskripsi, lokasi_kejadian }, media, video = null) {
  const f = new FormData();
  Object.entries({ id_kategori, topik, deskripsi, lokasi_kejadian }).forEach(([k, v]) => f.append(k, String(v ?? '')));
  const list = Array.isArray(media) ? media : media ? [media] : [];
  for (const m of list) {
    if (m.kind === 'video') await appendFile(f, 'video', m);
    else await appendFile(f, 'foto', { ...m, kind: 'photo' });
  }
  if (video) await appendFile(f, 'video', { ...video, kind: 'video' });
  return j('/api/aduan', { method: 'POST', body: f });
}

export const editAduan = (id, { id_kategori, topik, deskripsi, lokasi_kejadian }) =>
  j(`/api/aduan/${id}`, jsonBody('PATCH', { id_kategori, topik, deskripsi, lokasi_kejadian }));

export const batalkanAduan = (id) => j(`/api/aduan/${id}`, { method: 'DELETE' });

export const kirimSurvei = (body) => j('/api/survei', jsonBody('POST', body));