/**
 * Penyimpanan gambar LOKAL (tanpa Supabase / layanan eksternal).
 *
 * Semua upload dikirim ke server sendiri (POST /api/upload) dan disimpan di
 * folder `uploads/` pada server. URL yang dikembalikan relatif (`/uploads/...`)
 * sehingga bisa dibuka dari device mana pun yang mengakses situs ini.
 *
 * Nama file & fungsi dipertahankan agar komponen lain tidak perlu diubah.
 * `supabase` sengaja null: semua kode yang memakainya sudah punya jalur cadangan
 * lewat API server (/api/sync/...).
 */
import { API_BASE_URL } from './api';

export const supabase: any = null as any;

const TOKEN_KEY = 'cdc_auth_token';

async function uploadToServer(file: File | Blob, folder: string): Promise<string | null> {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      console.warn('[Upload] Belum login — upload ke server dibatalkan.');
      return null;
    }
    const res = await fetch(`${API_BASE_URL}/upload?folder=${encodeURIComponent(folder)}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': file.type || 'image/jpeg'
      },
      body: file
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      console.error('[Upload] Gagal:', (data as any).error || res.status);
      return null;
    }
    return data.url as string;
  } catch (e) {
    console.error('[Upload] Exception:', e);
    return null;
  }
}

export async function uploadProfilePhoto(_userId: string, file: File): Promise<string | null> {
  return uploadToServer(file, 'profile');
}

export async function uploadTeamMemberPhoto(file: File): Promise<string | null> {
  return uploadToServer(file, 'team');
}

export async function uploadContentImage(file: File | Blob, folder = 'berita'): Promise<string | null> {
  return uploadToServer(file, folder);
}

/** Terima DataURL base64 → upload; URL biasa dikembalikan apa adanya. */
export async function uploadDataUrlToStorage(dataUrl: string, folder = 'berita'): Promise<string | null> {
  if (!dataUrl) return null;
  if (!dataUrl.startsWith('data:')) return dataUrl;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    return await uploadToServer(blob, folder);
  } catch (e) {
    console.error('[Upload] Gagal konversi dataURL ke blob:', e);
    return null;
  }
}
