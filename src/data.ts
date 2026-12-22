/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  User,
  Mahasiswa,
  Alumni,
  Mitra,
  Lowongan,
  PengajuanMagang,
  UploadedDocument,
  TracerStudy,
  Berita,
  Pengumuman,
  SurveiLulusan,
  KontenKarir,
  EventLayananItem,
  SuratKeputusan,
  DokumenAkreditasi,
  KalenderKegiatan,
  LaporanKinerja,
  GaleriItem,
  KonselingConfig,
  KonselingInfoItem,
  KonselingJadwalItem,
  VisiMisiConfig,
  AnggotaTim,
  SocialMediaItem,
  HelpdeskConfig,
  KomentarBerita,
  StatusKomentar,
  CdcClubConfig,
  HeroSlideItem,
  CampusHiringItem,
  JobFairItem,
  JobFairCompany,
  StatistikConfig,
  InfografisLayananItem,
  KategoriInfografis,
  LaporanProdi,
  DokumenHibah
} from './types';
import { API_BASE_URL } from './config/api';
import {
  fetchInitialDatabaseFromSupabase,
  fetchPublicDatabase,
  deleteFromSupabase,
  syncUserToSupabase,
  syncMahasiswaToSupabase,
  syncAlumniToSupabase,
  syncMitraToSupabase,
  syncLowonganToSupabase,
  syncPengajuanToSupabase,
  syncTracerStudyToSupabase,
  syncKontenKarirToSupabase,
  syncBeritaToSupabase,
  syncPengumumanToSupabase,
  syncSurveiLulusanToSupabase,
  syncSuratKeputusanToSupabase,
  syncDokumenAkreditasiToSupabase,
  syncLaporanProdiToSupabase,
  syncDokumenHibahToSupabase,
  syncKalenderKegiatanToSupabase,
  syncLaporanKinerjaToSupabase,
  syncGaleriItemToSupabase,
  syncSocialMediaToSupabase,
  syncKomentarBeritaToSupabase,
  syncUploadedDocumentToSupabase,
  syncAnggotaTimToSupabase,
  syncHeroSlideToSupabase,
  syncKonselingConfigToSupabase,
  syncVisiMisiConfigToSupabase,
  syncCampusHiringToSupabase,
  syncJobFairToSupabase,
  sendPublicKomentar,
  fetchDirectKomentarBerita
} from './services/dbService';

// Default Foto Profil bergaya WhatsApp (Abu-abu netral dengan siluet kepala & bahu putih)
export const DEFAULT_AVATAR_WA = '/default-avatar-wa.svg';

/**
 * Mengembalikan foto profil valid, atau foto profil default WhatsApp jika kosong / foto dummy lama
 */
export function getCleanPhotoUrl(url?: string | null): string {
  if (!url || typeof url !== 'string' || !url.trim()) return DEFAULT_AVATAR_WA;
  // Jika masih menggunakan foto dummy lama Unsplash, alihkan ke foto profil default WhatsApp
  if (url.includes('photo-1534528741775-53994a69daeb') || url.includes('photo-1560250097-0b93528c311a')) {
    return DEFAULT_AVATAR_WA;
  }
  return url;
}

// Daftar Fakultas Resmi Universitas Muhammadiyah Kendari (UM Kendari)
export const FAKULTAS_LIST: string[] = [
  'Fakultas Teknik',
  'Fakultas Ekonomi dan Bisnis Islam',
  'Fakultas Keguruan dan Ilmu Pendidikan',
  'Fakultas Agama Islam',
  'Fakultas Hukum',
  'Fakultas Ilmu Sosial dan Ilmu Politik',
  'Fakultas Pertanian',
  'Fakultas Perikanan dan Ilmu Kelautan',
  'Fakultas Kedokteran dan Ilmu Kesehatan',
  'Program Pascasarjana (S2)'
];

// Pemetaan Program Studi Resmi per Fakultas di UM Kendari
export const PRODI_MAP: Record<string, string[]> = {
  'Fakultas Teknik': [
    'Teknik Arsitektur',
    'Teknik Lingkungan',
    'Teknik Sipil',
    'Teknik/Rekayasa Pertambangan',
    'Sistem dan Teknologi Informasi',
    'Teknik Kimia',
    'Teknik Metalurgi'
  ],
  'Fakultas Pertanian': [
    'Agribisnis',
    'Teknologi Industri Pertanian',
    'Magister Agribisnis (S2)'
  ],
  'Fakultas Perikanan dan Ilmu Kelautan': [
    'Teknologi Hasil Perikanan',
    'Pemanfaatan Sumber Daya Perikanan'
  ],
  'Fakultas Perikanan & Ilmu Kelautan': [
    'Teknologi Hasil Perikanan',
    'Pemanfaatan Sumber Daya Perikanan'
  ],
  'Fakultas Ilmu Sosial dan Ilmu Politik': [
    'Ilmu Pemerintahan',
    'Desain Komunikasi Visual',
    'Humas dan Komunikasi Digital (D4)',
    'Magister Ilmu Pemerintahan (S2)'
  ],
  'Fakultas Ilmu Sosial & Ilmu Politik': [
    'Ilmu Pemerintahan',
    'Desain Komunikasi Visual',
    'Humas dan Komunikasi Digital (D4)',
    'Magister Ilmu Pemerintahan (S2)'
  ],
  'Fakultas Hukum': [
    'Ilmu Hukum',
    'Magister Ilmu Hukum (S2)'
  ],
  'Fakultas Ekonomi dan Bisnis Islam': [
    'Manajemen',
    'Bisnis Digital',
    'Magister Manajemen (S2)'
  ],
  'Fakultas Ekonomi': [
    'Manajemen',
    'Bisnis Digital',
    'Magister Manajemen (S2)'
  ],
  'Fakultas Keguruan dan Ilmu Pendidikan': [
    'Administrasi Pendidikan',
    'Pendidikan Guru Anak Usia Dini',
    'Pendidikan Bahasa Inggris',
    'Pendidikan Non Formal',
    'Pendidikan Teknologi Informasi',
    'Pendidikan Matematika',
    'Magister Administrasi Pendidikan (S2)',
    'Magister Pendidikan Bahasa Inggris (S2)'
  ],
  'Fakultas Keguruan & Ilmu Pendidikan': [
    'Administrasi Pendidikan',
    'Pendidikan Guru Anak Usia Dini',
    'Pendidikan Bahasa Inggris',
    'Pendidikan Non Formal',
    'Pendidikan Teknologi Informasi',
    'Pendidikan Matematika',
    'Magister Administrasi Pendidikan (S2)',
    'Magister Pendidikan Bahasa Inggris (S2)'
  ],
  'Fakultas Agama Islam': [
    'Pendidikan Agama Islam',
    'Psikologi Islam'
  ],
  'Fakultas Kedokteran dan Ilmu Kesehatan': [
    'Kedokteran',
    'Teknologi Laboratorium Medik (D4)',
    'Farmasi (D3)'
  ],
  'Program Pascasarjana (S2)': [
    'Magister Agribisnis (S2)',
    'Magister Ilmu Pemerintahan (S2)',
    'Magister Ilmu Hukum (S2)',
    'Magister Manajemen (S2)',
    'Magister Administrasi Pendidikan (S2)',
    'Magister Pendidikan Bahasa Inggris (S2)'
  ]
};

// Tidak ada data contoh: seluruh data berasal dari database/server.
export const SEED_USERS: User[] = [];

export const SEED_MAHASISWA: Mahasiswa[] = [];

export const SEED_ALUMNI: Alumni[] = [];

export const SEED_MITRA: Mitra[] = [];

export function sortJobsByNewest(jobs: Lowongan[]): Lowongan[] {
  return [...jobs].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    if (timeA !== timeB) {
      return timeB - timeA; // Newest first
    }
    return b.id.localeCompare(a.id, undefined, { numeric: true });
  });
}

/** Membandingkan tipe lowongan ('magang' | 'kerja') tanpa sensitif huruf besar/kecil. */
export function isJobTipe(tipe: string | undefined | null, target: 'magang' | 'kerja'): boolean {
  return String(tipe || '').trim().toLowerCase() === target;
}

export const SEED_LOWONGAN: Lowongan[] = [];

export const DEFAULT_SAMPLE_PDF_DATA_URL = `data:application/pdf;base64,JVBERi0xLjQKJSC1tbW1CjEgMCBvYmoKPDwvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlIC9QYWdlcyAvQ291bnQgMSAvS2lkcyBbMyAwIFJdPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZSAvUGFnZSAvUGFyZW50IDIgMCBSIC9NZWRpYUJveCBbMCAwIDYxMiA3OTJdIC9Db250ZW50cyA0IDAgUiAvUmVzb3VyY2VzIDw8L0ZvbnQgPDwvRjEgNSAwIFI+Pj4+PgplbmRvYmoKNCAwIG9iago8PC9MZW5ndGggMjA1Pj4Kc3RyZWFtCkJVCkJUMgogL0YxIDIyIFRmCiA1MCA3MzAgVGQKIChDVVJRQ0VMVU0gVklUQUUgKENWKSAtIFBFTEFNQVIgUkVTTUkpIFRqCiAwIC0zMCBUZgogL0YxIDE0IFRmCiAoUG9ydGFsIENEQyBVbml2ZXJzaXRhcyBNdWhhbW1hZGl5YWggS2VuZGFyaSkgVGoKIDAgLTMwIFRmCiAvRjEgMTIgVGYKIChEb2t1bWVuIENTIFBlbGFtYXIgVGVydmVyaWZpa2FzaSAmIExlbmdrYXApIFRqCkVUCgplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2E+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjggMDAwMDAgbiAKMDAwMDAwMDEyNSAwMDAwMCBuIAowMDAwMDAwMjM4IDAwMDAwIG4gCjAwMDAwMDA0OTQgMDAwMDAgbiAKdHJhaWxlcgo8PC9TaXplIDYgL1Jvb3QgMSAwIFI+PgpzdGFydHhyZWYKNTY1CiUlRU9GCg==`;

export const SEED_PENGAJUAN_MAGANG: PengajuanMagang[] = [];

export const SEED_DOCUMENTS: UploadedDocument[] = [];

export const SEED_TRACER_STUDIES: TracerStudy[] = [];

export const SEED_BERITA: Berita[] = [];

export const SEED_KONTEN_KARIR: KontenKarir[] = [];

export const SEED_PENGUMUMAN: Pengumuman[] = [];

export const SEED_EVENT_LAYANAN: EventLayananItem[] = [];

export const SEED_SURVEI_LULUSAN: SurveiLulusan[] = [];

export const SEED_KONTEN_KARIR_PRESENTASI: KontenKarir[] = [];

export const SAMPLE_PDF_BASE64 = 'data:application/pdf;base64,JVBERi0xLjQKJSDi48vNCiAxIDAgb2JqCjw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+CmVuZG9iagoyIDAgb2JqCjw8L1R5cGUvUGFnZXMvQ291bnQgMS9LaWRzWzMgMCBSXT4+CmVuZG9iagozIDAgb2JqCjw8L1R5cGUvUGFnZS9QYXJlbnQgMiAwIFIvTWVkaWFCb3hbMCAwIDYxMiA3OTJdL0NvbnRlbnRzIDQgMCBSL1Jlc291cmNlczw8L0ZvbnQ8PC9GMSA1IDAgUj4+Pj4+CmVuZG9iago0IDAgb2JqCjw8L0xlbmd0aCA3Nz4+CnN0cmVhbQpCVAovRjEgMjQgVGYKNzAgNzIwIFRkCihTVVJBVCBLRVBVVFVTRUFOIENEQyBVTSBLRU5EQVJJKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj4KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDA0MDAwMDAxNSAwMDAwMCBuIAowMDAwMDAwNjggMDAwMDAgbiAKMDA0MDAwMDEyNSAwMDAwMCBuIAowMDAwMDAyNDQgMDAwMDAgbiAKMDA0MDAwMDM3MiAwMDAwMCBuIAp0cmFpbGVyCjw8L1NpemUgNj4+CnN0YXJ0eHJlZgoxNzgKJSVFT0Y=';


export const FAKULTAS_LOGO_MAP: Record<string, string> = {
  'Fakultas Teknik': '/logo-umk.png',
  'Fakultas Pertanian': '/logo-umk.png',
  'Fakultas Perikanan dan Ilmu Kelautan': '/logo-umk.png',
  'Fakultas Perikanan & Ilmu Kelautan': '/logo-umk.png',
  'Fakultas Ekonomi dan Bisnis Islam': '/logo-febi.png',
  'Fakultas Ekonomi': '/logo-febi.png',
  'Fakultas Keguruan dan Ilmu Pendidikan': '/logo-umk.png',
  'Fakultas Keguruan & Ilmu Pendidikan': '/logo-umk.png',
  'Fakultas Agama Islam': '/logo-umk.png',
  'Fakultas Hukum': '/logo-umk.png',
  'Fakultas Ilmu Sosial dan Ilmu Politik': '/logo-umk.png',
  'Fakultas Ilmu Sosial & Ilmu Politik': '/logo-umk.png',
  'Fakultas Kedokteran dan Ilmu Kesehatan': '/logo-umk.png',
  'Program Pascasarjana (S2)': '/logo-umk.png'
};

export const FAKULTAS_KODE_MAP: Record<string, string> = {
  'Fakultas Teknik': 'FT',
  'Fakultas Pertanian': 'FP',
  'Fakultas Perikanan dan Ilmu Kelautan': 'FPIK',
  'Fakultas Ekonomi dan Bisnis Islam': 'FEBI',
  'Fakultas Keguruan dan Ilmu Pendidikan': 'FKIP',
  'Fakultas Agama Islam': 'FAI',
  'Fakultas Hukum': 'FH',
  'Fakultas Ilmu Sosial dan Ilmu Politik': 'FISIP',
  'Fakultas Kedokteran dan Ilmu Kesehatan': 'FKIK',
  'Program Pascasarjana (S2)': 'PPs'
};

export const SEED_DOKUMEN_AKREDITASI: DokumenAkreditasi[] = [];

export const SEED_LAPORAN_PRODI: LaporanProdi[] = [];

export const SEED_DOKUMEN_HIBAH: DokumenHibah[] = [];

export const SEED_SURAT_KEPUTUSAN: SuratKeputusan[] = [];

export const SEED_KALENDER_KEGIATAN: KalenderKegiatan[] = [];

export const SEED_LAPORAN_KINERJA: LaporanKinerja[] = [];

export const SEED_GALERI_ITEMS: GaleriItem[] = [];

// Helper to safely access database keys
export const SEED_SOCIAL_MEDIA: SocialMediaItem[] = [];

export type DBKey =
  | 'users'
  | 'mahasiswa'
  | 'alumni'
  | 'mitra'
  | 'lowongan'
  | 'pengajuan_magang'
  | 'uploaded_documents'
  | 'tracer_studies'
  | 'berita'
  | 'pengumuman'
  | 'survei_lulusan'
  | 'konten_karir'
  | 'surat_keputusan'
  | 'dokumen_akreditasi'
  | 'laporan_prodi'
  | 'dokumen_hibah'
  | 'kalender_kegiatan'
  | 'laporan_kinerja'
  | 'galeri_items'
  | 'social_media'
  | 'komentar_berita'
  | 'statistik_config';

const LEGACY_DUMMY_IDS = new Set<string>([
  'usr_admin', 'usr_mhs1', 'usr_mhs2', 'usr_alumni1', 'usr_alumni2', 'usr_mitra1', 'usr_mitra2', 'usr_viewer',
  'mhs1', 'mhs2', 'alm1', 'alm2', 'mtr1', 'mtr2', 'cert_1', 'cert_2',
  'low1', 'low2', 'low3', 'low5', 'low6', 'low7', 'low8', 'low9', 'low10',
  'low_magang3', 'low_magang4', 'low_magang5', 'low_magang6', 'low_magang7', 'low_magang8', 'low_magang9',
  'pj_001', 'pj_002', 'doc_001', 'doc_002', 'doc_003',
  'tr_001', 'tr_002', 'tr_003', 'tr_004', 'tr_005', 'tr_006',
  'news1', 'news2', 'news3', 'news4', 'news5', 'news6', 'news7',
  'kk_seed_berita1', 'kk_seed_berita2', 'kk_seed_ws1', 'kk_seed_ss1', 'kk_seed_sm1',
  'ann1', 'ann2',
  'evt_ws_001', 'evt_ws_002', 'evt_ws_003', 'evt_ws_004',
  'evt_ss_001', 'evt_ss_002', 'evt_ss_003',
  'evt_sm_001', 'evt_sm_002', 'evt_sm_003',
  'evt_wo_workshop-public-speaking-perso', 'evt_wo_workshop-excel-data-analysis-u',
  'evt_wo_workshop-digital-marketing-soc', 'evt_se_seminar-nasional-strategi-suks',
  'evt_se_seminar-karir-bumn-rahasia-lol', 'evt_se_negosiasi-gaji-dan-benefit-kerja',
  'evt_se_seminar-motivasi-bangun-mental', 'evt_so_soft-skill-class-etika-profesi',
  'evt_so_soft-skill-class-teamwork-lead', 'evt_so_soft-skill-class-time-manageme',
  'evt_so_adaptabilitas-dan-etika-digital',
  'sv_001', 'prest_007', 'prest_008', 'prest_009', 'prest_010', 'prest_011', 'prest_012',
  'prest_013', 'prest_014', 'prest_015', 'prest_016', 'prest_017', 'prest_018',
  'da_ft_01', 'da_ft_02', 'da_ft_03', 'da_ft_04', 'da_ft_05', 'da_ft_06', 'da_ft_07',
  'da_fp_01', 'da_fp_02', 'da_fp_03', 'da_fpik_01', 'da_fpik_02',
  'da_fisip_01', 'da_fisip_02', 'da_fisip_03', 'da_fisip_04', 'da_fh_01', 'da_fh_02',
  'da_febi_01', 'da_febi_02', 'da_febi_03',
  'da_fkip_01', 'da_fkip_02', 'da_fkip_03', 'da_fkip_04', 'da_fkip_05', 'da_fkip_06', 'da_fkip_07', 'da_fkip_08',
  'da_fai_01', 'da_fai_02', 'da_fkik_01', 'da_fkik_02', 'da_fkik_03',
  'sk_1', 'sk_2', 'sk_3', 'sk_4', 'sk_5', 'sk_6',
  'kal_1', 'kal_2', 'kal_3', 'lap_1', 'lap_2', 'lap_3',
  'gal_1', 'gal_2', 'gal_3', 'gal_4',
  'soc_fb', 'soc_ig', 'soc_yt', 'soc_web',
  'ch_1', 'ch_2', 'ch_3', 'ch_4', 'ch_5', 'ch_6', 'ch_7', 'ch_8',
  'jf_1', 'jf_2', 'jf_3', 'jf_4', 'jf_5', 'jf_6', 'jf_7', 'jf_8',
  'info_ch_1', 'info_ch_2'
]);

function purgeLegacyDummy<T extends { id?: string }>(records: T[]): T[] {
  return records.filter((item) => !item || typeof item.id !== 'string' || !LEGACY_DUMMY_IDS.has(item.id));
}

const DEFAULT_SEEDS = {
  users: SEED_USERS,
  mahasiswa: SEED_MAHASISWA,
  alumni: SEED_ALUMNI,
  mitra: SEED_MITRA,
  lowongan: SEED_LOWONGAN,
  pengajuan_magang: SEED_PENGAJUAN_MAGANG,
  uploaded_documents: SEED_DOCUMENTS,
  tracer_studies: SEED_TRACER_STUDIES,
  berita: SEED_BERITA,
  pengumuman: SEED_PENGUMUMAN,
  survei_lulusan: SEED_SURVEI_LULUSAN,
  konten_karir: [...SEED_KONTEN_KARIR, ...SEED_KONTEN_KARIR_PRESENTASI],
  surat_keputusan: SEED_SURAT_KEPUTUSAN,
  dokumen_akreditasi: SEED_DOKUMEN_AKREDITASI,
  laporan_prodi: SEED_LAPORAN_PRODI,
  dokumen_hibah: SEED_DOKUMEN_HIBAH,
  kalender_kegiatan: SEED_KALENDER_KEGIATAN,
  laporan_kinerja: SEED_LAPORAN_KINERJA,
  galeri_items: SEED_GALERI_ITEMS,
  social_media: SEED_SOCIAL_MEDIA,
  infografis_layanan: [],
};

// In-Memory Database State (Inisialisasi awal + segera pulihkan dari localStorage jika tersedia)
const MEMORY_DB: Record<string, any[]> = { ...DEFAULT_SEEDS };

if (typeof window !== 'undefined' && window.localStorage) {
  try {
    Object.keys(DEFAULT_SEEDS).forEach((key) => {
      const storageKey = `cdc_umk_${key}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            MEMORY_DB[key] = purgeLegacyDummy(parsed);
            if (key === 'lowongan') {
              MEMORY_DB[key] = purgeLegacyDummy(parsed).map((item: any) => ({
                ...item,
                ...(typeof item?.tipe === 'string' ? { tipe: item.tipe.toLowerCase() } : {}),
                ...(typeof item?.status === 'string' ? { status: item.status.toLowerCase() } : {}),
              }));
            }
            if (key === 'dokumen_akreditasi' && SEED_DOKUMEN_AKREDITASI.length > 0) {
              const updatedList = SEED_DOKUMEN_AKREDITASI.map(seedItem => {
                const existing = (MEMORY_DB[key] as any[]).find((x: any) => x.id === seedItem.id);
                return existing ? { ...seedItem, ...existing, prodi: seedItem.prodi, jenjang: seedItem.jenjang, fakultas: seedItem.fakultas, kodeFakultas: seedItem.kodeFakultas } : seedItem;
              });
              MEMORY_DB[key] = updatedList.map((item: any) => {
                if (item?.fakultas === 'Fakultas Ekonomi dan Bisnis Islam' && (!item.logoFakultasUrl || item.logoFakultasUrl === '/logo-umk.png')) {
                  return { ...item, logoFakultasUrl: '/logo-febi.png' };
                }
                return item;
              });
              try { localStorage.setItem(storageKey, JSON.stringify(MEMORY_DB[key])); } catch { }
            }
          }
        } catch { }
      }
    });
  } catch { }
}

let _dbInitialized = false;

// Async initializer: boot publik (tanpa login) + full dataset (kalau ada token).
// Urutan: /public-data dulu agar beranda selalu live → /all-data kalau ada token.
// Fallback localStorage HANYA jika backend tidak terjangkau (network error), TANPA menimpa kolom yang sudah live.
export async function initializeDB(): Promise<void> {
  const syncLocalConfigFromData = (data: Record<string, any[]>) => {
    if (!data) return;
    if (data.anggota_tims?.length > 0) localStorage.setItem('cdc_umk_keanggotaan_tim', JSON.stringify(data.anggota_tims));
    if (data.hero_slides?.length > 0) {
      const validSlides = data.hero_slides.filter((s: any) => s.imageUrl && !s.imageUrl.includes('/images/hero-'));
      if (validSlides.length > 0) {
        localStorage.setItem('cdc_umk_hero_slides_v5', JSON.stringify(validSlides));
        try { window.dispatchEvent(new CustomEvent('cdc_hero_slides_updated', { detail: validSlides })); } catch { }
      }
    }
    if (data.konseling_configs?.length > 0) localStorage.setItem('cdc_umk_konseling_config', JSON.stringify(data.konseling_configs[0]));
    if (data.visi_misi_configs?.length > 0) localStorage.setItem('cdc_umk_visi_misi_config', JSON.stringify(data.visi_misi_configs[0]));
    if (data.campus_hirings?.length > 0) localStorage.setItem('cdc_umk_campus_hiring', JSON.stringify(data.campus_hirings));
    if (data.job_fair_events?.length > 0) localStorage.setItem('cdc_umk_job_fair', JSON.stringify(data.job_fair_events));
  };

  try {
    const liveData = await fetchInitialDatabaseFromSupabase();
    if (liveData) {
      Object.keys(liveData).forEach(key => {
        if (Array.isArray(liveData[key])) {
          MEMORY_DB[key] = liveData[key];
          try {
            const storageKey = `cdc_umk_${key}`;
            localStorage.setItem(storageKey, JSON.stringify(sanitizeRecordsForStorage(key as DBKey, liveData[key])));
          } catch { /* abaikan jika storage penuh */ }
        }
      });
      // Berita hanya ada di tabel 'beritas' di DB; proyeksikan ke MEMORY_DB['konten_karir'] agar admin dashboard dapat menampilkannya
      if (Array.isArray(liveData.berita)) {
        const existingKK = ((MEMORY_DB['konten_karir'] || []) as any[]).filter((k: any) => k.jenis !== 'berita');
        const beritaAsKK = liveData.berita.map((b: any) => ({
          id: b.id,
          jenis: 'berita',
          judul: b.judul || b.title || '',
          body: b.body || b.content || '',
          thumbnail: b.thumbnail || b.coverImageUrl || '',
          penulis: b.penulis || 'Admin Website',
          status: b.status || 'published',
          createdAt: b.createdAt,
          updatedAt: b.updatedAt,
          kategori: b.kategori || 'Umum',
          scope: b.scope || 'LOKAL',
          isPinned: !!b.isPinned
        }));
        MEMORY_DB['konten_karir'] = [...existingKK, ...beritaAsKK];
      }
      syncLocalConfigFromData(liveData);
      console.log('⚡ [Portal Data Engine] Storage dialihkan 100% ke Supabase PostgreSQL Database!');
      return;
    }
    const publicData = await fetchPublicDatabase();
    if (publicData) {
      Object.keys(publicData).forEach(key => {
        if (Array.isArray(publicData[key]) && publicData[key].length > 0) {
          MEMORY_DB[key] = publicData[key];
        }
      });
      if (Array.isArray(publicData.berita)) {
        const existingKK = ((MEMORY_DB['konten_karir'] || []) as any[]).filter((k: any) => k.jenis !== 'berita');
        const beritaAsKK = publicData.berita.map((b: any) => ({
          id: b.id,
          jenis: 'berita',
          judul: b.judul || b.title || '',
          body: b.body || b.content || '',
          thumbnail: b.thumbnail || b.coverImageUrl || '',
          penulis: b.penulis || 'Admin Website',
          status: b.status || 'published',
          createdAt: b.createdAt,
          updatedAt: b.updatedAt,
          kategori: b.kategori || 'Umum',
          scope: b.scope || 'LOKAL',
          isPinned: !!b.isPinned
        }));
        MEMORY_DB['konten_karir'] = [...existingKK, ...beritaAsKK];
      }
      syncLocalConfigFromData(publicData);
      console.log('⚡ [Portal Data Engine] Konten publik live dari Supabase PostgreSQL (mode tamu).');
      return;
    }

    // Jika liveData dan publicData gagal diakses (misal server backend offline)
    throw new Error('Database backend offline / tidak dapat diakses, menggunakan data lokal.');
  } catch (err) {
    console.warn('[DB Init Exception] Falling back to localStorage:', err);
    // Fallback: gunakan localStorage dengan versioning (disanitasi: tanpa kolom password).
    // Migrasi hanya membuang record dummy lama — upload admin tetap dipertahankan.
    const CURRENT_SEED_VERSION = 'v20_preserve_admin_uploads';
    if (localStorage.getItem('cdc_seed_version') !== CURRENT_SEED_VERSION) {
      const legacyCaches = [
        ...Object.keys(DEFAULT_SEEDS).map((key) => `cdc_umk_${key}`),
        'cdc_umk_hero_slides_v5',
        'cdc_umk_campus_hiring',
        'cdc_umk_job_fair',
        'cdc_umk_infografis_layanan'
      ];
      legacyCaches.forEach((storageKey) => {
        try {
          const saved = localStorage.getItem(storageKey);
          if (!saved) return;
          const parsed = JSON.parse(saved);
          if (!Array.isArray(parsed)) return;
          const dbKey = storageKey.replace(/^cdc_umk_/, '') as DBKey;
          localStorage.setItem(storageKey, JSON.stringify(sanitizeRecordsForStorage(dbKey, purgeLegacyDummy(parsed))));
        } catch { /* abaikan */ }
      });
      localStorage.setItem('cdc_seed_version', CURRENT_SEED_VERSION);
    }

    // Load persisted data from localStorage into MEMORY_DB so registered users & edits persist across refresh!
    Object.keys(DEFAULT_SEEDS).forEach((key) => {
      const storageKey = `cdc_umk_${key}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            MEMORY_DB[key] = purgeLegacyDummy(parsed);
          }
        } catch {
          // keep default seed
        }
      }
    });
  } finally {
    _dbInitialized = true;
    cleanupGoogleUsersEducation();
    if (typeof window !== 'undefined') {
      try { window.dispatchEvent(new CustomEvent('cdc_data_updated')); } catch { /* abaikan */ }
    }
  }
}

// Auto cleanup helper for Google users to ensure clean slate if no NIM has been registered
export function cleanupGoogleUsersEducation() {
  try {
    const users = (MEMORY_DB['users'] as User[]) || [];
    const students = (MEMORY_DB['mahasiswa'] as Mahasiswa[]) || [];
    let changed = false;

    students.forEach(st => {
      const u = users.find(usr => usr.id === st.userId);
      const isGoogle = u && (
        u.password === 'google_authenticated' || 
        u.id.startsWith('usr_google_') || 
        u.email.toLowerCase().includes('akunrekantim')
      );
      if (isGoogle && !st.nim) {
        if (st.qualifications && st.qualifications.length > 0) {
          st.qualifications = [];
          changed = true;
        }
        if (st.programStudi || st.fakultas || st.angkatan || st.graduationYear) {
          st.programStudi = '';
          st.fakultas = '';
          st.angkatan = '';
          st.graduationYear = '';
          changed = true;
        }
      }
    });

    if (changed) {
      saveToDB('mahasiswa', students);
    }
  } catch (e) {
    // silent
  }
}

// Tarik ulang dataset privat (/all-data, butuh token) lalu timpa MEMORY_DB.
// Dipakai pasca-login agar dashboard langsung lihat data live penuh.
export async function refreshLiveDatabase(): Promise<boolean> {
  try {
    const liveData = await fetchInitialDatabaseFromSupabase();
    if (liveData) {
      Object.keys(liveData).forEach(key => {
        if (Array.isArray(liveData[key])) {
          MEMORY_DB[key] = liveData[key];
          try {
            const storageKey = `cdc_umk_${key}`;
            localStorage.setItem(storageKey, JSON.stringify(sanitizeRecordsForStorage(key as DBKey, liveData[key])));
          } catch { /* abaikan jika storage penuh */ }
        }
      });
    }

    // Direct fetch untuk komentar_berita agar selalu fresh dari Supabase PostgreSQL
    try {
      const directKomentar = await fetchDirectKomentarBerita();
      if (Array.isArray(directKomentar) && directKomentar.length > 0) {
        MEMORY_DB['komentar_berita'] = directKomentar;
        try {
          localStorage.setItem('cdc_umk_komentar_berita', JSON.stringify(directKomentar));
        } catch { /* abaikan */ }
      }
    } catch { /* abaikan */ }

    if (typeof window !== 'undefined' && liveData) {
      try { window.dispatchEvent(new CustomEvent('cdc_data_updated')); } catch { /* abaikan */ }
    }

    return !!liveData;
  } catch {
    return false;
  }
}

// SECURITY: strip field sensitif sebelum persist ke localStorage.
// Chrome Inspect → Application → Local Storage tidak boleh memuat password/hash/token.
// Backend (/api/all-data, /api/login) sudah exclude password; lapisan ini pertahanan kedua
// bila ada record lama atau kode lain yang membawa field password ke MEMORY_DB.
function sanitizeRecordsForStorage<T>(key: DBKey, data: T[]): T[] {
  if (key !== 'users' || !Array.isArray(data)) return data;
  return (data as any[]).map((row) => {
    if (!row || typeof row !== 'object' || !('password' in row)) return row;
    const { password: _dropped, ...safe } = row as any;
    return safe as T;
  });
}

// Fetch item dari In-Memory DB
export function getFromDB<T>(key: DBKey): T[] {
  if (!_dbInitialized) {
    initializeDB();
  }

  // BUG-003 FIX: Prioritaskan MEMORY_DB (data live dari Supabase) di atas localStorage cache.
  // MEMORY_DB yang sudah terisi dari Supabase (via initializeDB/refreshLiveDatabase) TIDAK ditimpa localStorage.
  // localStorage hanya dipakai sebagai fallback jika MEMORY_DB belum terisi.
  const memData = MEMORY_DB[key];
  if (Array.isArray(memData)) {
    return memData as T[];
  }

  // Fallback: baca dari localStorage hanya jika MEMORY_DB kosong
  if (typeof window !== 'undefined' && window.localStorage) {
    const storageKey = `cdc_umk_${key}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          MEMORY_DB[key] = parsed;
          // Self-heal: bila data lama di browser masih memuat password, timpa dgn versi bersih
          if (key === 'users' && parsed.some((r: any) => r && typeof r === 'object' && 'password' in r)) {
            try { localStorage.setItem(storageKey, JSON.stringify(sanitizeRecordsForStorage(key, parsed))); } catch { /* quota */ }
          }
          return parsed as T[];
        }
      } catch {
        // ignore parse error
      }
    }
  }

  return (MEMORY_DB[key] as T[]) || [];
}


// Simpan/Update item ke In-Memory DB & Sinkronisasi Langsung ke Supabase PostgreSQL
export function saveToDB<T>(key: DBKey, data: T[]) {
  MEMORY_DB[key] = data;

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem(`cdc_umk_${key}`, JSON.stringify(sanitizeRecordsForStorage(key, data)));
      window.dispatchEvent(new CustomEvent(`cdc_${key}_updated`, { detail: data }));
      window.dispatchEvent(new CustomEvent('cdc_data_updated', { detail: { key, data } }));
    } catch {
      // quota
    }
  }

  // Asynchronous Sync ke Supabase PostgreSQL Database API
  // SECURITY: sync 'users' hanya untuk record TANPA password plaintext.
  // Password hanya boleh ditulis via /api/register atau /api/sync/:entity (bcrypt di backend).
  setTimeout(async () => {
    try {
      if (key === 'users' && Array.isArray(data)) {
        for (const item of data as any[]) {
          if (item && typeof item === 'object' && 'password' in item && typeof (item as any).password === 'string' && (item as any).password.length > 0 && !(item as any).password.startsWith('$2')) {
            console.warn('[Sync Skip] users: password plaintext tidak disinkron — gunakan /api/register atau endpoint sync backend.');
            continue;
          }
          await syncUserToSupabase(item);
        }
      } else if (key === 'mahasiswa' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncMahasiswaToSupabase(item);
        }
      } else if (key === 'alumni' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncAlumniToSupabase(item);
        }
      } else if (key === 'mitra' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncMitraToSupabase(item);
        }
      } else if (key === 'lowongan' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncLowonganToSupabase(item);
        }
      } else if (key === 'pengajuan_magang' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncPengajuanToSupabase(item);
        }
      } else if ((key === ('tracer_study' as any) || key === 'tracer_studies') && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncTracerStudyToSupabase(item);
        }
      } else if (key === 'konten_karir' && Array.isArray(data)) {
        for (const item of data as any[]) {
          // Berita HANYA masuk ke tabel 'beritas' di database, TIDAK KE 'konten_karirs'
          if (item && item.jenis === 'berita') {
            try {
              await syncBeritaToSupabase({
                id: item.id,
                judul: item.judul,
                body: item.body,
                thumbnail: item.thumbnail,
                penulis: item.penulis || 'Admin Website',
                status: item.status || 'published',
                slug: item.id,
                kategori: item.kategori || 'Umum',
                scope: item.scope || 'LOKAL',
                isPinned: !!item.isPinned
              });
            } catch (errBerita: any) {
              console.warn('[Sync Berita]', errBerita?.message || errBerita);
            }
          } else {
            // Konten non-berita (lowongan, program, presentasi, dll) tetap ke 'konten_karirs'
            await syncKontenKarirToSupabase(item);
          }
        }
      } else if (key === 'berita' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncBeritaToSupabase(item);
        }
      } else if (key === 'pengumuman' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncPengumumanToSupabase(item);
        }
      } else if (key === 'dokumen_akreditasi' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncDokumenAkreditasiToSupabase(item);
        }
      } else if (key === 'laporan_prodi' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncLaporanProdiToSupabase(item);
        }
      } else if (key === 'dokumen_hibah' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncDokumenHibahToSupabase(item);
        }
      } else if (key === 'surat_keputusan' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncSuratKeputusanToSupabase(item);
        }
      } else if (key === 'kalender_kegiatan' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncKalenderKegiatanToSupabase(item);
        }
      } else if (key === 'laporan_kinerja' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncLaporanKinerjaToSupabase(item);
        }
      } else if (key === 'galeri_items' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncGaleriItemToSupabase(item);
        }
      } else if (key === 'social_media' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncSocialMediaToSupabase(item);
        }
      } else if (key === 'komentar_berita' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncKomentarBeritaToSupabase(item);
        }
      } else if (key === 'survei_lulusan' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncSurveiLulusanToSupabase(item);
        }
      } else if (key === 'uploaded_documents' && Array.isArray(data)) {
        for (const item of data as any[]) {
          await syncUploadedDocumentToSupabase(item);
        }
      }
    } catch (e: any) {
      // FIX Bug #2: log error lebih informatif agar mudah di-debug via DevTools Console
      const msg = e?.message || String(e);
      const isAuthError = msg.includes('403') || msg.includes('401') || msg.includes('token') || msg.includes('Belum login');
      if (isAuthError) {
        console.error(`[Sync GAGAL → Supabase] entity=${key}: Sesi/token tidak valid. Silakan login ulang.`, msg);
      } else {
        console.error(`[Sync GAGAL → Supabase] entity=${key}:`, msg);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cdc_sync_error', { detail: { key, message: msg, isAuthError } }));
      }
    }
  }, 0);
}

// Helper to push new item at top
export function insertToDB<T extends { id: string }>(key: DBKey, item: T): T {
  const current = getFromDB<T>(key);
  current.unshift(item);
  saveToDB(key, current);
  return item;
}

// Helper to update item
export function updateInDB<T extends { id: string }>(key: DBKey, item: T): T {
  const current = getFromDB<T>(key);
  const index = current.findIndex(i => i.id === item.id);
  if (index !== -1) {
    current[index] = item;
  } else {
    current.push(item);
  }
  saveToDB(key, current);
  return item;
}

// Helper to delete item
export function deleteInDB<T extends { id: string }>(key: DBKey, id: string) {
  const current = getFromDB<T>(key);
  const target = current.find(i => i.id === id) as any;
  const filtered = current.filter(i => i.id !== id);
  MEMORY_DB[key] = filtered;
  saveToDB(key, filtered);

  // Jika item yang dihapus dari konten_karir adalah jenis 'berita' atau key === 'berita', HANYA hapus dari tabel 'beritas'
  if ((key === 'konten_karir' && target && target.jenis === 'berita') || key === 'berita') {
    deleteFromSupabase('berita', id).catch((err) => {
      console.warn('[Delete Berita]', err?.message || err);
    });
  } else {
    deleteFromSupabase(key, id);
  }
}

/* ─────────────────────────────────────────────────────────────────
   REGISTRATION MODULE HELPERS
───────────────────────────────────────────────────────────────── */
export interface RegisterAlumniPayload {
  name: string;
  nim: string;
  email: string;
  password?: string;
  phone?: string;
  programStudi: string;
  fakultas: string;
  tahunLulus: string;
  userStatusType?: 'Mahasiswa' | 'Alumni';
  statusPekerjaan?: 'bekerja' | 'wirausaha' | 'lanjut_studi' | 'belum_bekerja' | 'mahasiswa_aktif';
}

export interface RegisterMitraPayload {
  namaInstansi: string;
  kontakPerson: string;
  email: string;
  password?: string;
  phone?: string;
  bidangIndustri?: string;
  alamat?: string;
  website?: string;
}

export function registerUser(
  role: 'alumni' | 'mitra',
  payload: RegisterAlumniPayload | RegisterMitraPayload
): User {
  const users = getFromDB<User>('users');

  // Check if alumni/mahasiswa email uses @umkendari.ac.id
  if (role === 'alumni') {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!cleanEmail.endsWith('@umkendari.ac.id')) {
      throw new Error('Pendaftaran mahasiswa/alumni wajib menggunakan email resmi kampus (@umkendari.ac.id).');
    }
  }

  // Check if email already exists
  const exists = users.some(u => u.email.toLowerCase() === payload.email.toLowerCase());
  if (exists) {
    throw new Error('Email sudah terdaftar di sistem. Silakan gunakan email lain atau login.');
  }

  const userId = `usr_${role}_${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  // SECURITY: password wajib kuat — tidak ada lagi fallback 'password'
  if (!payload.password || typeof payload.password !== 'string') {
    throw new Error('Password wajib diisi.');
  }
  if (
    payload.password.length < 8 ||
    !/[A-Z]/.test(payload.password) ||
    !/[a-z]/.test(payload.password) ||
    !/[0-9]/.test(payload.password)
  ) {
    throw new Error('Password minimal 8 karakter, mengandung huruf besar, huruf kecil, dan angka.');
  }

  const newUser: User = {
    id: userId,
    name: role === 'alumni'
      ? (payload as RegisterAlumniPayload).name
      : `${(payload as RegisterMitraPayload).kontakPerson} (${(payload as RegisterMitraPayload).namaInstansi})`,
    email: payload.email,
    password: payload.password,
    phone: payload.phone || '',
    role: role === 'alumni' ? 'user' : 'mitra',
    userStatusType: role === 'alumni' ? ((payload as RegisterAlumniPayload).userStatusType || 'Mahasiswa') : undefined,
    status: 'active', // Active by default so testing is smooth and immediate
    photoUrl: DEFAULT_AVATAR_WA,
    createdAt: now
  };

  insertToDB<User>('users', newUser);

  if (role === 'alumni') {
    const almPayload = payload as RegisterAlumniPayload;
    const newAlumni: Alumni = {
      id: `alm_${Date.now().toString(36)}`,
      userId: userId,
      nim: almPayload.nim,
      nama: almPayload.name,
      email: almPayload.email,
      phone: almPayload.phone || '',
      programStudi: almPayload.programStudi,
      fakultas: almPayload.fakultas,
      tahunLulus: almPayload.tahunLulus,
      statusPekerjaan: almPayload.statusPekerjaan || (almPayload.userStatusType === 'Mahasiswa' ? 'mahasiswa_aktif' : 'belum_bekerja')
    };
    insertToDB<Alumni>('alumni', newAlumni);

    // Create fresh clean Mahasiswa profile with reset/empty resume fields for self-configuration
    const newMahasiswa: Mahasiswa = {
      id: `mhs_${userId}`,
      userId: userId,
      nim: almPayload.nim,
      nama: almPayload.name,
      email: almPayload.email,
      phone: almPayload.phone || '',
      fakultas: almPayload.fakultas,
      programStudi: almPayload.programStudi,
      angkatan: almPayload.tahunLulus,
      graduationYear: almPayload.tahunLulus,
      semester: almPayload.userStatusType === 'Mahasiswa' ? 6 : 8,
      userStatusType: almPayload.userStatusType || 'Mahasiswa',
      alamat: '',
      photoUrl: newUser.photoUrl,
      aboutMe: '',
      ipk: '',
      nationality: 'Indonesia',
      opportunityType: '',
      preferredStartDate: '',
      gender: '',
      industries: '',
      locations: '',
      university: 'Universitas Muhammadiyah Kendari',
      skills: [],
      experiences: [],
      certificates: [],
      qualifications: [],
      languages: []
    };
    insertToDB<Mahasiswa>('mahasiswa', newMahasiswa);

    // Initialize clean empty bookmarks for new user
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(`cdc_saved_job_ids_${userId}`, JSON.stringify([]));
      }
    } catch { }
  } else if (role === 'mitra') {
    const mtrPayload = payload as RegisterMitraPayload;
    const newMitra: Mitra = {
      id: `mtr_${Date.now().toString(36)}`,
      userId: userId,
      namaInstansi: mtrPayload.namaInstansi,
      bidangIndustri: mtrPayload.bidangIndustri || 'Umum',
      alamat: mtrPayload.alamat || '',
      kontakPerson: mtrPayload.kontakPerson,
      email: mtrPayload.email,
      phone: mtrPayload.phone || '',
      website: mtrPayload.website || '',
      statusKerjaSama: 'aktif'
    };
    insertToDB<Mitra>('mitra', newMitra);
  }

  return newUser;
}

/**
 * Autentikasi langsung dengan Akun Google (Login / Auto-Register)
 */
export function loginOrRegisterWithGoogle(googleAccount: {
  name: string;
  email: string;
  photoUrl?: string;
}): { user: User; isNew: boolean } {
  const users = getFromDB<User>('users');
  const existingUser = users.find(
    u => u.email.toLowerCase() === googleAccount.email.trim().toLowerCase()
  );

  const now = new Date().toISOString();

  if (existingUser) {
    const updatedUser: User = {
      ...existingUser,
      lastLoginAt: now,
      photoUrl: googleAccount.photoUrl || existingUser.photoUrl
    };
    const updatedUsers = users.map(u => (u.id === existingUser.id ? updatedUser : u));
    saveToDB('users', updatedUsers);

    // Reset dummy education on Google user if it was auto-generated
    const students = getFromDB<Mahasiswa>('mahasiswa');
    const student = students.find(s => s.userId === existingUser.id);
    if (student && !student.nim) {
      student.qualifications = [];
      student.fakultas = '';
      student.programStudi = '';
      student.angkatan = '';
      student.graduationYear = '';
      saveToDB('mahasiswa', students);
    }

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('cdc_session_id', updatedUser.id);
      localStorage.setItem('cdc_auth_token', `google_token_${Date.now()}`);
    }

    return { user: updatedUser, isNew: false };
  }

  // Create new user through Google OAuth
  const userId = `usr_google_${Date.now().toString(36)}`;
  const newUser: User = {
    id: userId,
    name: googleAccount.name.trim(),
    email: googleAccount.email.trim().toLowerCase(),
    password: 'google_authenticated',
    phone: '',
    role: 'user',
    userStatusType: 'Mahasiswa',
    status: 'active',
    photoUrl: googleAccount.photoUrl || DEFAULT_AVATAR_WA,
    createdAt: now,
    lastLoginAt: now
  };
  insertToDB<User>('users', newUser);

  // Auto-generate clean, uninitialized Alumni & Mahasiswa profile
  const newAlumni: Alumni = {
    id: `alm_${Date.now().toString(36)}`,
    userId: userId,
    nim: '',
    nama: googleAccount.name.trim(),
    email: googleAccount.email.trim().toLowerCase(),
    phone: '',
    programStudi: '',
    fakultas: '',
    tahunLulus: '',
    statusPekerjaan: 'mahasiswa_aktif'
  };
  insertToDB<Alumni>('alumni', newAlumni);

  const newMahasiswa: Mahasiswa = {
    id: `mhs_${userId}`,
    userId: userId,
    nim: '',
    nama: googleAccount.name.trim(),
    email: googleAccount.email.trim().toLowerCase(),
    phone: '',
    fakultas: '',
    programStudi: '',
    angkatan: '',
    graduationYear: '',
    semester: 1,
    userStatusType: 'Mahasiswa',
    alamat: '',
    photoUrl: newUser.photoUrl,
    aboutMe: '',
    ipk: '',
    nationality: 'Indonesia',
    opportunityType: '',
    preferredStartDate: '',
    gender: '',
    industries: '',
    locations: '',
    university: 'Universitas Muhammadiyah Kendari',
    skills: [],
    experiences: [],
    certificates: [],
    qualifications: [],
    languages: []
  };
  insertToDB<Mahasiswa>('mahasiswa', newMahasiswa);

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('cdc_session_id', newUser.id);
    localStorage.setItem('cdc_auth_token', `google_token_${Date.now()}`);
    localStorage.setItem(`cdc_saved_job_ids_${userId}`, JSON.stringify([]));
  }

  return { user: newUser, isNew: true };
}

export async function updateUserProfile(userId: string, profileData: Partial<Mahasiswa>): Promise<Mahasiswa> {
  const students = getFromDB<Mahasiswa>('mahasiswa');
  let student = students.find(s => s.userId === userId);
  let updatedStudent: Mahasiswa;

  if (student) {
    updatedStudent = { ...student, ...profileData };
    // Tulis ke MEMORY_DB + localStorage (tanpa trigger saveToDB agar tidak double-sync)
    const allStudents = getFromDB<Mahasiswa>('mahasiswa');
    const idx = allStudents.findIndex(s => s.id === updatedStudent.id);
    if (idx !== -1) allStudents[idx] = updatedStudent;
    else allStudents.push(updatedStudent);
    (MEMORY_DB as any)['mahasiswa'] = allStudents;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('cdc_umk_mahasiswa', JSON.stringify(allStudents));
      }
    } catch { /* quota */ }
  } else {
    // Jika belum ada record, buat baru
    const newStudent: Mahasiswa = {
      id: `mhs_${Date.now()}`,
      userId: userId,
      nim: profileData.nim || '',
      nama: profileData.nama || '',
      email: profileData.email || '',
      phone: profileData.phone || '',
      programStudi: profileData.programStudi || '',
      fakultas: profileData.fakultas || '',
      angkatan: profileData.angkatan || '',
      semester: profileData.semester || 1,
      ...profileData
    };
    insertToDB<Mahasiswa>('mahasiswa', newStudent);
    updatedStudent = newStudent;
  }

  // Sync nama, email, photoUrl ke tabel users
  const users = getFromDB<User>('users');
  const userObj = users.find(u => u.id === userId);
  let updatedUser: User | undefined;
  if (userObj) {
    updatedUser = {
      ...userObj,
      name: profileData.nama || userObj.name,
      email: profileData.email || userObj.email,
      photoUrl: profileData.photoUrl || userObj.photoUrl,
      userStatusType: profileData.userStatusType || userObj.userStatusType
    };
    updateInDB<User>('users', updatedUser);
  }

  // FIX Bug #5: Sync ke tabel alumni jika user adalah alumni
  const alumniList = getFromDB<Alumni>('alumni');
  const alumniRecord = alumniList.find(a => a.userId === userId);
  if (alumniRecord) {
    const updatedAlumni: Alumni = {
      ...alumniRecord,
      nama: profileData.nama || alumniRecord.nama,
      email: profileData.email || alumniRecord.email,
      phone: profileData.phone || alumniRecord.phone,
    };
    updateInDB<Alumni>('alumni', updatedAlumni);
    // Sync alumni ke Supabase (best-effort, tidak throw jika gagal)
    syncAlumniToSupabase(updatedAlumni).catch(err =>
      console.warn('[updateUserProfile] Alumni sync gagal (non-fatal):', err?.message || err)
    );
  }

  // FIX Bug #1: Sync LANGSUNG ke Supabase dan TUNGGU hasilnya
  // Jika gagal, lempar error agar caller (saveProfileData) bisa menampilkan toast merah
  try {
    await syncMahasiswaToSupabase(updatedStudent);
    if (updatedUser) {
      await syncUserToSupabase(updatedUser);
    }
  } catch (err: any) {
    const msg = err?.message || String(err);
    // Deteksi token demo — beri pesan yang jelas
    if (msg.includes('403') || msg.includes('401') || msg.includes('token') || msg.includes('Belum login')) {
      throw new Error('Sesi login tidak valid atau telah berakhir. Silakan logout lalu login ulang agar data tersimpan ke database.');
    }
    throw new Error(`Gagal menyimpan ke database: ${msg}. Pastikan server berjalan dan Anda sudah login ulang.`);
  }

  return updatedStudent;
}

export function applyForJob(userId: string, job: Lowongan, extraData?: any) {
  if (isJobDeadlinePassed(job.deadline)) {
    throw new Error('Pendaftaran untuk lowongan ini telah ditutup karena telah melewati batas waktu (deadline).');
  }

  const students = getFromDB<Mahasiswa>('mahasiswa');
  const student = students.find(s => s.userId === userId);

  const users = getFromDB<User>('users');
  const currentUser = users.find(u => u.id === userId);

  const applicantName = extraData?.applicantName || (student ? student.nama : (currentUser?.name || 'Mahasiswa Pelamar'));
  const applicantEmail = extraData?.applicantEmail || (student ? student.email : (currentUser?.email || ''));
  const applicantProdi = extraData?.applicantProdi || (student ? student.programStudi : 'Teknologi Informasi');
  const isMahasiswaRole = student?.userStatusType === 'Mahasiswa' || (!student?.userStatusType && Boolean(student?.nim));
  const applicantNim = extraData?.applicantNim ?? (isMahasiswaRole ? (student?.nim || '') : '');

  const pengajuanId = `pj_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const newPengajuan: PengajuanMagang = {
    id: pengajuanId,
    mahasiswaId: student ? student.id : `mhs_${userId}`,
    userId: userId,
    lowonganId: job.id,
    mitraId: job.mitraId,
    namaInstansi: job.namaInstansi,
    namaMahasiswa: applicantName,
    nim: applicantNim,
    programStudi: applicantProdi,
    tujuanMagang: job.judul,
    lokasiMagang: job.lokasi,
    catatan: extraData?.applicantNotes || '',
    berkasUrl: extraData?.uploadedFileUrl || extraData?.berkasUrl || undefined,
    berkasNama: extraData?.uploadedFileName || extraData?.berkasNama || 'CV_Mahasiswa_Pelamar.pdf',
    tanggalMulai: new Date().toISOString().split('T')[0],
    tanggalSelesai: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'under_review',
    createdAt: new Date().toISOString(),
    ipk: student?.ipk || '',
    skills: student?.skills || [],
    experiences: student?.experiences || [],
    certificates: student?.certificates || [],
    qualifications: student?.qualifications || []
  };

  insertToDB<PengajuanMagang>('pengajuan_magang', newPengajuan);
  return newPengajuan;
}

/* ─────────────────────────────────────────────────────────────────
   KOMENTAR BERITA HELPERS (moderasi admin)
───────────────────────────────────────────────────────────────── */
export function getKomentarBerita(): KomentarBerita[] {
  return getFromDB<KomentarBerita>('komentar_berita');
}

/** Komentar yang sudah disetujui admin — untuk render publik. */
export function getApprovedKomentarBerita(slug: string): KomentarBerita[] {
  const cleanSlug = String(slug || '').toLowerCase();
  const unwrapped = cleanSlug.startsWith('kk-') ? cleanSlug.slice(3) : cleanSlug;
  return getKomentarBerita()
    .filter(k => {
      const bSlug = String(k.beritaSlug || '').toLowerCase();
      const bId = String((k as any).beritaId || '').toLowerCase();
      const isMatch = bSlug === cleanSlug || bSlug === unwrapped || bId === cleanSlug || bId === unwrapped;
      return isMatch && String(k.status || '').toLowerCase() === 'approved';
    })
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export async function insertKomentarBerita(item: KomentarBerita): Promise<KomentarBerita> {
  const current = getFromDB<KomentarBerita>('komentar_berita');
  current.unshift(item);
  MEMORY_DB['komentar_berita'] = current;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem('cdc_umk_komentar_berita', JSON.stringify(sanitizeRecordsForStorage('komentar_berita', current)));
    } catch { /* quota */ }
  }

  // Kirim langsung ke Supabase PostgreSQL via sendPublicKomentar (Dual-Path)
  try {
    const res = await sendPublicKomentar({
      id: item.id,
      beritaId: item.beritaId,
      beritaSlug: item.beritaSlug,
      beritaJudul: item.beritaJudul,
      nama: item.nama,
      email: item.email,
      komentar: item.komentar
    });
    console.log('✅ [Komentar Publik] Berhasil tersimpan ke Supabase PostgreSQL:', res);
  } catch (e: any) {
    console.warn('[Komentar Publik Sync Warning]:', e?.message || e);
    throw e;
  }

  return item;
}

export function updateKomentarBeritaStatus(id: string, status: StatusKomentar): KomentarBerita | null {
  const all = getKomentarBerita();
  const idx = all.findIndex(k => k.id === id);
  if (idx === -1) return null;
  const updated = { ...all[idx], status };
  updateInDB<KomentarBerita>('komentar_berita', updated);

  // Sync langsung record yang dimoderasi ke Supabase PostgreSQL
  syncKomentarBeritaToSupabase(updated).catch(err => {
    console.error('[Moderasi Komentar Sync Error]:', err);
  });

  return updated;
}

export function deleteKomentarBerita(id: string): void {
  deleteInDB<KomentarBerita>('komentar_berita', id);
}

/* ─────────────────────────────────────────────────────────────────
   BOOKMARK / SAVED JOBS HELPERS (ISOLATED PER USER)
───────────────────────────────────────────────────────────────── */
export function getSavedJobIds(userId?: string): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const currentUserId = userId || localStorage.getItem('cdc_session_id');
    const storageKey = currentUserId ? `cdc_saved_job_ids_${currentUserId}` : 'cdc_saved_job_ids_guest';
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getValidSavedJobs(userId?: string): Lowongan[] {
  const savedIds = getSavedJobIds(userId);
  const allJobs = getFromDB<Lowongan>('lowongan');
  return allJobs.filter(job => savedIds.includes(job.id));
}

export function toggleSaveJob(jobId: string, userId?: string): boolean {
  if (typeof localStorage === 'undefined') return false;
  const currentUserId = userId || localStorage.getItem('cdc_session_id');
  const storageKey = currentUserId ? `cdc_saved_job_ids_${currentUserId}` : 'cdc_saved_job_ids_guest';
  const current = getSavedJobIds(userId);
  let next: string[];
  let isSaved = false;
  if (current.includes(jobId)) {
    next = current.filter(id => id !== jobId);
    isSaved = false;
  } else {
    next = [...current, jobId];
    isSaved = true;
  }
  localStorage.setItem(storageKey, JSON.stringify(next));
  if (currentUserId) {
    localStorage.setItem(`saved_job_${currentUserId}_${jobId}`, isSaved ? 'true' : 'false');
  } else {
    localStorage.setItem(`saved_job_${jobId}`, isSaved ? 'true' : 'false');
  }
  return isSaved;
}

/* ─────────────────────────────────────────────────────────────────
   DATE FORMATTER HELPER
───────────────────────────────────────────────────────────────── */
export function formatDateDisplay(dateStr?: string | Date | null): string {
  if (!dateStr) return '';
  const str = typeof dateStr === 'string'
    ? dateStr
    : (dateStr instanceof Date ? dateStr.toISOString() : String(dateStr));
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const cleanDate = str.split('T')[0];
    const [year, month, day] = cleanDate.split('-');
    const monthIdx = parseInt(month, 10) - 1;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    if (!isNaN(parseInt(day, 10)) && monthIdx >= 0 && monthIdx < 12) {
      return `${parseInt(day, 10)} ${months[monthIdx]} ${year}`;
    }
  }
  return str;
}

/** Mengubah input kuota form menjadi angka >= 0, atau null bila dikosongkan/tidak valid. */
export function parseOptionalJobKuota(raw?: string | number | null): number | null {
  if (raw == null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.floor(parsed);
}

/** Format kuota lowongan untuk tampilan; kosong atau <= 0 tampil '-'. */
export function formatJobKuota(kuota?: number | string | null, withUnit = true): string {
  if (kuota == null || kuota === '') return '-';
  const num = Number(kuota);
  if (!Number.isFinite(num) || num <= 0) return '-';
  return withUnit ? `${num} Orang` : String(num);
}

/** Format deadline lowongan untuk tampilan; kosong/null tampil '-'. */
export function formatJobDeadline(deadline?: string | Date | null): string {
  if (!deadline) return '-';
  const formatted = formatDateDisplay(deadline);
  return formatted && formatted.trim() ? formatted : '-';
}

/* ─────────────────────────────────────────────────────────────────
   DEADLINE CHECKER HELPER
───────────────────────────────────────────────────────────────── */
export function isJobDeadlinePassed(deadlineStr?: string | Date | null): boolean {
  if (!deadlineStr) return false;
  const rawStr = typeof deadlineStr === 'string'
    ? deadlineStr
    : (deadlineStr instanceof Date ? deadlineStr.toISOString() : String(deadlineStr));
  if (!rawStr || !rawStr.trim()) return false;
  const str = rawStr.trim().toLowerCase();

  if (str.includes('tutup') || str.includes('expired') || str.includes('selesai')) {
    return true;
  }

  // YYYY-MM-DD pattern
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const cleanDate = str.split('T')[0];
    const [year, month, day] = cleanDate.split('-').map(n => parseInt(n, 10));
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      // Set deadline date to end of that day (23:59:59.999)
      const deadlineDate = new Date(year, month - 1, day, 23, 59, 59, 999);
      return new Date() > deadlineDate;
    }
  }

  // Indonesian text date format e.g. "15 Juli 2026" or "10 Agustus 2026"
  const indoMonths: Record<string, number> = {
    jan: 0, januari: 0,
    feb: 1, februari: 1,
    mar: 2, maret: 2,
    apr: 3, april: 3,
    mei: 4,
    jun: 5, juni: 5,
    jul: 6, juli: 6,
    agu: 7, agustus: 7,
    sep: 8, september: 8,
    okt: 9, oktober: 9,
    nov: 10, november: 10,
    des: 11, desember: 11
  };

  const matchIndo = str.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  if (matchIndo) {
    const day = parseInt(matchIndo[1], 10);
    const monthKey = matchIndo[2];
    const year = parseInt(matchIndo[3], 10);
    if (indoMonths[monthKey] !== undefined && !isNaN(day) && !isNaN(year)) {
      const deadlineDate = new Date(year, indoMonths[monthKey], day, 23, 59, 59, 999);
      return new Date() > deadlineDate;
    }
  }

  return false;
}

/* ─────────────────────────────────────────────────────────────────
   VISITOR COUNTER HELPER
   Counter global di server (mulai dari 1.000). Jika backend tidak bisa
   dihubungi (mis. preview lokal tanpa server), fallback ke localStorage
   tetap mulai dari 1.000.
───────────────────────────────────────────────────────────────── */
const BASE_VISITOR_COUNT = 1000;
const VISITOR_STORAGE_KEY = 'cdc_umk_visitor_count';
const VISITOR_SESSION_KEY = 'cdc_umk_session_tracked';

function getCachedVisitorCount(): number {
  try {
    const saved = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed)) return Math.max(BASE_VISITOR_COUNT, parsed);
    }
  } catch { /* abaikan */ }
  return BASE_VISITOR_COUNT;
}

/** Nilai tampilan saat ini (sinkron, dibaca dari cache yang disinkronkan server). */
export function trackAndGetVisitorCount(): string {
  return `${getCachedVisitorCount().toLocaleString('id-ID')}+`;
}

/**
 * Sinkronkan counter dengan server:
 * - Kunjungan pertama dalam sesi browser ini → POST /visitor-count (server +1).
 * - Refresh / navigasi berikutnya dalam sesi yang sama → GET /visitor-count (baca saja).
 * Hasilnya disimpan ke cache localStorage lalu memicu render ulang komponen.
 */
let visitorSyncPromise: Promise<void> | null = null;

/**
 * Sinkronkan counter dengan server:
 * - Kunjungan pertama dalam sesi browser ini → POST /visitor-count (server +1).
 * - Refresh / navigasi berikutnya dalam sesi yang sama → GET /visitor-count (baca saja).
 * Hasilnya disimpan ke cache localStorage lalu memicu render ulang komponen.
 * Promise di-cache agar React StrictMode / pemanggilan ganda tidak menambah 2x.
 */
export function syncVisitorCount(): Promise<void> {
  if (visitorSyncPromise) return visitorSyncPromise;

  visitorSyncPromise = (async () => {
    let alreadyTracked = false;
    try {
      alreadyTracked = sessionStorage.getItem(VISITOR_SESSION_KEY) === 'true';
    } catch { /* abaikan */ }

    try {
      const response = await fetch(`${API_BASE_URL}/visitor-count`, {
        method: alreadyTracked ? 'GET' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const serverCount = Number(data?.count);
      if (!Number.isFinite(serverCount)) throw new Error('Respons counter tidak valid');
      const normalized = Math.max(BASE_VISITOR_COUNT, Math.floor(serverCount));
      localStorage.setItem(VISITOR_STORAGE_KEY, String(normalized));
      sessionStorage.setItem(VISITOR_SESSION_KEY, 'true');
    } catch {
      // Fallback lokal (server offline): tetap mulai dari 1.000 dan hitung per sesi
      if (!alreadyTracked) {
        const next = getCachedVisitorCount() + 1;
        try {
          localStorage.setItem(VISITOR_STORAGE_KEY, String(next));
          sessionStorage.setItem(VISITOR_SESSION_KEY, 'true');
        } catch { /* abaikan */ }
      }
    }

    if (typeof window !== 'undefined') {
      try { window.dispatchEvent(new CustomEvent('cdc_data_updated')); } catch { /* abaikan */ }
    }
  })();

  return visitorSyncPromise;
}

// Helper untuk nomor WhatsApp Admin (Lapor Prestasi)
export function getAdminWaPrestasi(): string {
  const saved = localStorage.getItem('cdc_umk_admin_wa_prestasi');
  if (saved && saved.trim()) {
    let clean = saved.replace(/\D/g, '');
    if (clean.startsWith('0')) clean = '62' + clean.slice(1);
    return clean;
  }
  return '6285299887766';
}

export function saveAdminWaPrestasi(phone: string) {
  let clean = phone.replace(/\D/g, '');
  if (clean.startsWith('0')) clean = '62' + clean.slice(1);
  localStorage.setItem('cdc_umk_admin_wa_prestasi', clean);
}

/* ─────────────────────────────────────────────────────────────────
   HELPDESK & PEMULIHAN KATA SANDI CONFIG & HELPER
───────────────────────────────────────────────────────────────── */
export const DEFAULT_HELPDESK_CONFIG: HelpdeskConfig = {
  email: 'helpdesk@umkendari.ac.id',
  whatsappNumber: '0852-4100-9988',
  whatsappNote: '(Jam Kerja 08.00 - 16.00 WITA)',
  jamLayanan: 'Senin - Jumat: 08.00 - 16.00 WITA',
  defaultMessage: 'Halo Admin CDC UM Kendari, saya ingin berkonsultasi mengenai...',
  isFloatingActive: true
};

export function getHelpdeskConfig(): HelpdeskConfig {
  const saved = localStorage.getItem('cdc_umk_helpdesk_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        email: parsed.email || DEFAULT_HELPDESK_CONFIG.email,
        whatsappNumber: parsed.whatsappNumber || DEFAULT_HELPDESK_CONFIG.whatsappNumber,
        whatsappNote: parsed.whatsappNote ?? DEFAULT_HELPDESK_CONFIG.whatsappNote,
        jamLayanan: parsed.jamLayanan || DEFAULT_HELPDESK_CONFIG.jamLayanan,
        defaultMessage: parsed.defaultMessage || DEFAULT_HELPDESK_CONFIG.defaultMessage,
        isFloatingActive: parsed.isFloatingActive !== false
      };
    } catch (e) {
      // ignore
    }
  }
  return DEFAULT_HELPDESK_CONFIG;
}

export function saveHelpdeskConfig(config: HelpdeskConfig) {
  localStorage.setItem('cdc_umk_helpdesk_config', JSON.stringify(config));
}

/* ─────────────────────────────────────────────────────────────────
   KONSELING KARIR CONFIG & HELPER
───────────────────────────────────────────────────────────────── */
export const DEFAULT_KONSELING_CONFIG: KonselingConfig = {
  id: 'konseling_config_default',
  published: true,
  title: 'Layanan Konseling Karir UPT CDC UM Kendari',
  subtitle: 'Sesi konsultasi karir personal & pendampingan profesional untuk mahasiswa dan alumni Universitas Muhammadiyah Kendari',
  posterUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80',
  posterAlt: 'Poster Layanan Konseling Karir CDC UM Kendari',
  infoItems: [
    {
      id: 'info-1',
      judul: 'Konseling Perencanaan & Pengembangan Karir',
      deskripsi: 'Diskusi tatap muka maupun daring mengenai pemetaan minat, potensi diri, perencanaan karir jangka panjang, serta strategi menghadapi dunia kerja pasca kelulusan.',
      linkLabel: 'Panduan Konseling Karir',
      linkUrl: 'https://umkendari.ac.id'
    },
    {
      id: 'info-2',
      judul: 'Review CV, Cover Letter & Portofolio',
      deskripsi: 'Sesi penelaahan dan perbaikan dokumen lamaran kerja (CV, Surat Lamaran, & Portofolio) bersama konselor CDC agar sesuai standar industri profesional.',
      linkLabel: 'Template CV Standar CDC',
      linkUrl: 'https://umkendari.ac.id'
    },
    {
      id: 'info-3',
      judul: 'Simulasi & Konsultasi Persiapan Wawancara (Interview)',
      deskripsi: 'Simulasi wawancara kerja (mock interview), latihan menjawab pertanyaan teknis & HRD, serta tips percaya diri saat menghadapi proses rekrutmen.',
      linkLabel: 'Tips & Trik Wawancara Kerja',
      linkUrl: 'https://umkendari.ac.id'
    }
  ],
  jadwalItems: [
    {
      id: 'jdw-1',
      hari: 'Senin - Kamis',
      jam: '09.00 - 15.00 WITA',
      lokasi: 'Ruang Konseling CDC UM Kendari, Gedung Rektorat Lt. 2',
      kuotaPerHari: '5 Sesi / Hari',
      status: 'buka'
    },
    {
      id: 'jdw-2',
      hari: 'Jumat',
      jam: '09.00 - 11.30 WITA',
      lokasi: 'Ruang Konseling CDC UM Kendari / Daring via Zoom',
      kuotaPerHari: '3 Sesi / Hari',
      status: 'buka'
    }
  ],
  narasiWa: 'Ingin menjadwalkan sesi konseling karir atau mengajukan pertanyaan lebih lanjut? Silakan hubungi Admin Konseling Karir CDC UM Kendari melalui WhatsApp di bawah ini.',
  adminWaNumber: '6285299887766',
  adminWaDefaultMessage: 'Halo Admin CDC UM Kendari, saya ingin berkonsultasi mengenai Layanan Konseling Karir.'
};

export function getKonselingConfig(): KonselingConfig {
  const saved = localStorage.getItem('cdc_umk_konseling_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return {
          ...DEFAULT_KONSELING_CONFIG,
          ...parsed,
          infoItems: Array.isArray(parsed.infoItems) ? parsed.infoItems : DEFAULT_KONSELING_CONFIG.infoItems,
          jadwalItems: Array.isArray(parsed.jadwalItems) ? parsed.jadwalItems : DEFAULT_KONSELING_CONFIG.jadwalItems,
        };
      }
    } catch (e) {
      console.error('Error parsing konseling config:', e);
    }
  }
  return DEFAULT_KONSELING_CONFIG;
}

export async function saveKonselingConfig(config: KonselingConfig): Promise<void> {
  const updated = {
    ...config,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem('cdc_umk_konseling_config', JSON.stringify(updated));
  // Sync ke server/database — tunggu hasilnya agar UI bisa menampilkan error bila gagal.
  await syncKonselingConfigToSupabase(updated);
}

/* =========================================================
 *  CDC UM KENDARI CLUB (card beranda + badge footer, 1 toggle)
 * =======================================================*/
export const DEFAULT_CDC_CLUB_CONFIG: CdcClubConfig = {
  id: 'cdc_club_config_default',
  published: true,
  title: 'CDC UM KENDARI CLUB',
  subtitle: 'Bergabunglah dengan komunitas alumni tangguh yang tersebar di seluruh nusantara.',
  buttonText: 'Gabung Komunitas',
  buttonUrl: 'https://umkendari.ac.id'
};

export function getCdcClubConfig(): CdcClubConfig {
  const saved = localStorage.getItem('cdc_umk_cdc_club_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_CDC_CLUB_CONFIG, ...parsed };
      }
    } catch (e) {
      console.error('Error parsing cdc club config:', e);
    }
  }
  return DEFAULT_CDC_CLUB_CONFIG;
}

export function saveCdcClubConfig(config: CdcClubConfig): void {
  const updated = { ...config, updatedAt: new Date().toISOString() } as CdcClubConfig & { updatedAt?: string };
  localStorage.setItem('cdc_umk_cdc_club_config', JSON.stringify(updated));
}

/* =========================================================
 *  VISI & MISI (config gambar beranda)
 * =======================================================*/
export const DEFAULT_VISI_MISI_CONFIG: VisiMisiConfig = {
  id: 'visi_misi_default',
  // Fallback ke aset publik bawaan kalau admin belum upload
  imageUrl: '/visi-misi-cdc.svg'
};

export function getVisiMisiConfig(): VisiMisiConfig {
  const saved = localStorage.getItem('cdc_umk_visi_misi_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && typeof parsed.imageUrl === 'string') {
        return { ...DEFAULT_VISI_MISI_CONFIG, ...parsed };
      }
    } catch (e) {
      console.error('Error parsing visi misi config:', e);
    }
  }
  return DEFAULT_VISI_MISI_CONFIG;
}

export function saveVisiMisiConfig(config: VisiMisiConfig): void {
  const updated = { ...config, updatedAt: new Date().toISOString() };
  localStorage.setItem('cdc_umk_visi_misi_config', JSON.stringify(updated));
  // FIX: sync ke Supabase (fire-and-forget)
  setTimeout(async () => {
    try {
      await syncVisiMisiConfigToSupabase(updated);
    } catch (e: any) {
      console.error('[Sync GAGAL → Supabase] visi_misi_config:', e?.message || e);
    }
  }, 0);
}

export const DEFAULT_ANGGOTA_TIM: AnggotaTim[] = [
  {
    id: 'tim_1',
    nama: 'drh. Retno Murwanti, M.P., Ph.D.',
    jabatan: 'Kepala Kantor Alumni',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop',
    urutan: 1
  },
  {
    id: 'tim_2',
    nama: 'Ariani Ratna Budiati, S.S., M.A.',
    jabatan: 'Ketua Tim Kerja Program & Hubungan Alumni',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=600&auto=format&fit=crop',
    urutan: 2
  },
  {
    id: 'tim_3',
    nama: 'Merryta Andriani, S.E., Akt.',
    jabatan: 'Ketua Tim Kerja Pengembangan Karier Lulusan',
    photoUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=600&auto=format&fit=crop',
    urutan: 3
  },
  {
    id: 'tim_4',
    nama: 'Nindi Mabruri Asnan, S.I.P., M.A.',
    jabatan: 'Pengelola Alumni',
    photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop',
    urutan: 4
  },
  {
    id: 'tim_5',
    nama: 'Lusiawati Dewi Nurvitasari, S.Pd.',
    jabatan: 'Pengelola Alumni',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop',
    urutan: 5
  },
  {
    id: 'tim_6',
    nama: 'Dewi Novyantari, S.Ant.',
    jabatan: 'Pengelola Alumni',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    urutan: 6
  },
  {
    id: 'tim_7',
    nama: 'Saputro Eko Rahmatulloh, S.Kom.',
    jabatan: 'Pengolah Layanan Teknologi Informasi dan Komputer',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop',
    urutan: 7
  },
  {
    id: 'tim_8',
    nama: 'Ira Shavilla Sudjono',
    jabatan: 'Asisten Program',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=600&auto=format&fit=crop',
    urutan: 8
  },
  {
    id: 'tim_9',
    nama: 'Shafna Puspita Prastya',
    jabatan: 'Asisten Program',
    photoUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=600&auto=format&fit=crop',
    urutan: 9
  },
  {
    id: 'tim_10',
    nama: 'Andreas Hanches Parlindungan S',
    jabatan: 'Asisten Program',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop',
    urutan: 10
  },
  {
    id: 'tim_11',
    nama: 'Ni Luh Putu Swandewi',
    jabatan: 'Asisten Program',
    photoUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=600&auto=format&fit=crop',
    urutan: 11
  },
  {
    id: 'tim_12',
    nama: 'Ahmad Lutfi Alfajar',
    jabatan: 'Asisten Program',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
    urutan: 12
  }
];

export function getAnggotaTim(): AnggotaTim[] {
  // 1. Cek MEMORY_DB (telah diisi oleh fetchPublicDatabase / Supabase live)
  if (MEMORY_DB['anggota_tims'] && MEMORY_DB['anggota_tims'].length > 0) {
    return MEMORY_DB['anggota_tims'] as AnggotaTim[];
  }
  
  // 2. Fallback: LocalStorage (jika boot database gagal)
  const saved = localStorage.getItem('cdc_umk_keanggotaan_tim');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item: any) => {
          if (!item.photoUrl && item.fotoUrl) {
            return { ...item, photoUrl: item.fotoUrl };
          }
          return item;
        });
      }
    } catch (e) {
      console.error('Error parsing anggota tim:', e);
    }
  }
  return DEFAULT_ANGGOTA_TIM;
}

/**
 * Simpan atau perbarui SATU anggota tim ke database Supabase PostgreSQL secara atomik.
 * Menghindari looping banyak request, mencegah terkena rate limiter, dan melempar error asli jika gagal.
 */
export async function saveSingleAnggotaTim(item: AnggotaTim): Promise<AnggotaTim> {
  const current = getAnggotaTim();
  const existingIdx = current.findIndex((x) => x.id === item.id);
  const updatedList = existingIdx >= 0
    ? current.map((x) => (x.id === item.id ? item : x))
    : [...current, item];

  // 1. Simpan langsung ke database Supabase PostgreSQL (melempar error jika gagal)
  const result = await syncAnggotaTimToSupabase(item);

  // 2. Jika sukses, perbarui state runtime dan offline storage
  MEMORY_DB['anggota_tims'] = updatedList;
  try {
    localStorage.setItem('cdc_umk_keanggotaan_tim', JSON.stringify(updatedList));
  } catch (err) {
    console.warn('[Storage] Gagal menyimpan ke localStorage:', err);
  }

  return result || item;
}

export async function saveAnggotaTim(items: AnggotaTim[]): Promise<boolean> {
  // 1. Update MEMORY_DB seketika agar langsung aktif di runtime
  MEMORY_DB['anggota_tims'] = items;

  // 2. Simpan ke LocalStorage sebagai offline fallback
  try {
    localStorage.setItem('cdc_umk_keanggotaan_tim', JSON.stringify(items));
  } catch (err) {
    console.warn('[Storage] Gagal menyimpan ke localStorage (quota exceeded):', err);
  }

  // 3. Sync setiap anggota ke Supabase
  let allSuccess = true;
  for (const item of items) {
    try {
      await syncAnggotaTimToSupabase(item);
    } catch (e: any) {
      allSuccess = false;
      console.error('[Sync GAGAL → Supabase] anggota_tim id=' + item.id + ':', e?.message || e);
    }
  }
  return allSuccess;
}

export async function deleteAnggotaTim(id: string): Promise<boolean> {
  const current = getAnggotaTim();
  const filtered = current.filter((item) => item.id !== id);
  MEMORY_DB['anggota_tims'] = filtered;
  try {
    localStorage.setItem('cdc_umk_keanggotaan_tim', JSON.stringify(filtered));
  } catch (err) {
    console.warn('[Storage] Gagal update localStorage saat hapus:', err);
  }

  try {
    await deleteFromSupabase('anggota_tims', id);
    return true;
  } catch (err: any) {
    console.error('[Delete GAGAL → Supabase] anggota_tims id=' + id + ':', err?.message || err);
    return false;
  }
}

// Default Seed Hero Slides Beranda Utama (6 Slide Banner Resmi UMK)
export const SEED_HERO_SLIDES: HeroSlideItem[] = [
  {
    id: 'slide-1',
    title: 'Sambutan Rektor UM Kendari',
    imageUrl: '/sambutan_rektor_2MB_final.svg',
    targetUrl: '',
    alt: 'Sambutan Rektor UM Kendari - Slide 1',
    isActive: true,
    order: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 'slide-2',
    title: 'Perkenalan CDC UM Kendari',
    imageUrl: '/PERKENALAN.svg',
    targetUrl: '',
    alt: 'Perkenalan CDC UM Kendari - Slide 2',
    isActive: true,
    order: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'slide-3',
    title: 'Kreativitas & Inovasi Mahasiswa',
    imageUrl: '/KREATIVITAS_DAN_INOVASI_900KB.svg',
    targetUrl: '',
    alt: 'Kreativitas & Inovasi - Slide 3',
    isActive: true,
    order: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: 'slide-4',
    title: 'Pengembangan Karir CDC',
    imageUrl: '/PENGEMBANGAN_KARIR_900KB.svg',
    targetUrl: '',
    alt: 'Pengembangan Karir CDC - Slide 4',
    isActive: true,
    order: 4,
    createdAt: new Date().toISOString()
  },
  {
    id: 'slide-5',
    title: 'Tracer Study UM Kendari',
    imageUrl: '/TENTANG%20TRACER.svg',
    targetUrl: '',
    alt: 'Tracer Study UM Kendari - Slide 5',
    isActive: true,
    order: 5,
    createdAt: new Date().toISOString()
  },
  {
    id: 'slide-6',
    title: 'Bimbingan & Konseling Karir',
    imageUrl: '/KONSELING%20KARIR.svg',
    targetUrl: 'konseling',
    alt: 'Bimbingan & Konseling Karir - Slide 6',
    isActive: true,
    order: 6,
    createdAt: new Date().toISOString()
  }
];

export function getHeroSlides(): HeroSlideItem[] {
  const saved = localStorage.getItem('cdc_umk_hero_slides_v5');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Auto-heal: buang record dummy lama & path broken /images/hero-
        const valid = purgeLegacyDummy(parsed).filter((s: any) => s.imageUrl && !s.imageUrl.includes('/images/hero-'));
        if (valid.length > 0) {
          return valid.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        }
      }
    } catch (e) {
      console.error('Error parsing hero slides:', e);
    }
  }
  // Migrate or initialize from latest SEED_HERO_SLIDES
  try {
    localStorage.setItem('cdc_umk_hero_slides_v5', JSON.stringify(SEED_HERO_SLIDES));
  } catch { }
  return SEED_HERO_SLIDES;
}

export function saveHeroSlides(slides: HeroSlideItem[]): void {
  localStorage.setItem('cdc_umk_hero_slides_v5', JSON.stringify(slides));
  try { window.dispatchEvent(new CustomEvent('cdc_hero_slides_updated', { detail: slides })); } catch { }
  // FIX: sync setiap slide ke Supabase (fire-and-forget)
  setTimeout(async () => {
    for (const slide of slides) {
      try {
        await syncHeroSlideToSupabase({ ...slide, urutan: (slide as any).order ?? 0 });
      } catch (e: any) {
        console.error('[Sync GAGAL → Supabase] hero_slides id=' + slide.id + ':', e?.message || e);
      }
    }
  }, 0);
}

// Default Seeds for Campus Hiring
export const SEED_CAMPUS_HIRING: CampusHiringItem[] = [];

// Seluruh data berasal dari server. Daftar seed kosong dipertahankan hanya sebagai
// bentuk kompatibel untuk filter identitas legacy.
const isSeedId = (id: string, seeds: { id: string }[]) => seeds.some((x) => x.id === id);

function readServerList<T extends { id: string }>(memKey: string, storageKey: string, seeds: { id: string }[]): T[] {
  const fromMem = MEMORY_DB[memKey] as T[];
  let list: T[] = [];
  if (Array.isArray(fromMem)) {
    list = fromMem;
  } else {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(parsed)) list = parsed;
    } catch { /* abaikan */ }
  }
  return purgeLegacyDummy(list).filter((i) => i && !isSeedId(i.id, seeds));
}

function reportSyncError(key: string, id: string, e: any) {
  const msg = e?.message || String(e);
  console.error(`[Sync GAGAL] ${key} id=${id}:`, msg);
  if (typeof window !== 'undefined') {
    const isAuthError = /401|403|token|Belum login/i.test(msg);
    window.dispatchEvent(new CustomEvent('cdc_sync_error', { detail: { key, message: msg, isAuthError } }));
  }
}

export function getCampusHiring(): CampusHiringItem[] {
  if (import.meta.env.PROD) {
    return readServerList<CampusHiringItem>('campus_hiring', 'cdc_umk_campus_hiring', SEED_CAMPUS_HIRING);
  }
  const fromMem = MEMORY_DB['campus_hiring'] as CampusHiringItem[];
  if (Array.isArray(fromMem) && fromMem.length >= SEED_CAMPUS_HIRING.length) {
    return fromMem;
  }
  const saved = localStorage.getItem('cdc_umk_campus_hiring');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length >= SEED_CAMPUS_HIRING.length) {
        return purgeLegacyDummy(parsed);
      }
    } catch (e) {
      console.error('Error parsing campus hiring:', e);
    }
  }
  return SEED_CAMPUS_HIRING;
}

export function saveCampusHiring(items: CampusHiringItem[]): void {
  const real = import.meta.env.PROD ? items.filter((i) => !isSeedId(i.id, SEED_CAMPUS_HIRING)) : items;
  MEMORY_DB['campus_hiring'] = real;
  try { localStorage.setItem('cdc_umk_campus_hiring', JSON.stringify(real)); } catch { /* kuota */ }
  // Sync setiap item ke server (PostgreSQL lokal)
  setTimeout(async () => {
    for (const item of real) {
      try {
        await syncCampusHiringToSupabase(item);
      } catch (e: any) {
        reportSyncError('campus_hiring', item.id, e);
      }
    }
  }, 0);
}

// Default Seeds for Job Fair & Career Expo
export const SEED_JOB_FAIR: JobFairItem[] = [];

export function getJobFair(): JobFairItem[] {
  if (import.meta.env.PROD) {
    return readServerList<JobFairItem>('job_fair', 'cdc_umk_job_fair', SEED_JOB_FAIR);
  }
  const fromMem = MEMORY_DB['job_fair'] as JobFairItem[];
  if (Array.isArray(fromMem) && fromMem.length > 0) {
    return fromMem;
  }
  const saved = localStorage.getItem('cdc_umk_job_fair');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return purgeLegacyDummy(parsed);
      }
    } catch (e) {
      console.error('Error parsing job fair:', e);
    }
  }
  return SEED_JOB_FAIR;
}

export function saveJobFair(items: JobFairItem[]): void {
  const real = import.meta.env.PROD ? items.filter((i) => !isSeedId(i.id, SEED_JOB_FAIR)) : items;
  MEMORY_DB['job_fair'] = real;
  try { localStorage.setItem('cdc_umk_job_fair', JSON.stringify(real)); } catch { /* kuota */ }
  setTimeout(async () => {
    for (const item of real) {
      try {
        await syncJobFairToSupabase(item);
      } catch (e: any) {
        reportSyncError('job_fair', item.id, e);
      }
    }
  }, 0);
}

// Document Section Database Helpers

export function getDokumenAkreditasi(): DokumenAkreditasi[] {
  return getFromDB<DokumenAkreditasi>('dokumen_akreditasi');
}

export function saveDokumenAkreditasi(items: DokumenAkreditasi[]): void {
  saveToDB<DokumenAkreditasi>('dokumen_akreditasi', items);
}

export function getLaporanProdi(): LaporanProdi[] {
  return getFromDB<LaporanProdi>('laporan_prodi');
}

export function saveLaporanProdi(items: LaporanProdi[]): void {
  saveToDB<LaporanProdi>('laporan_prodi', items);
}

export function getDokumenHibah(): DokumenHibah[] {
  return getFromDB<DokumenHibah>('dokumen_hibah');
}

export function saveDokumenHibah(items: DokumenHibah[]): void {
  saveToDB<DokumenHibah>('dokumen_hibah', items);
}

export function getSuratKeputusan(): SuratKeputusan[] {
  const saved = localStorage.getItem('cdc_umk_surat_keputusan');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return purgeLegacyDummy(parsed);
    } catch { }
  }
  return SEED_SURAT_KEPUTUSAN;
}

export function saveSuratKeputusan(items: SuratKeputusan[]): void {
  saveToDB('surat_keputusan', items);
}

export function getKalenderKegiatan(): KalenderKegiatan[] {
  return getFromDB<KalenderKegiatan>('kalender_kegiatan');
}

export function saveKalenderKegiatan(items: KalenderKegiatan[]): void {
  saveToDB('kalender_kegiatan', items);
}

export function getLaporanKinerja(): LaporanKinerja[] {
  return getFromDB<LaporanKinerja>('laporan_kinerja');
}

export function saveLaporanKinerja(items: LaporanKinerja[]): void {
  saveToDB('laporan_kinerja', items);
}

export function getGaleriItems(): GaleriItem[] {
  return getFromDB<GaleriItem>('galeri_items');
}

export function saveGaleriItems(items: GaleriItem[]): void {
  saveToDB('galeri_items', items);
}

/* ─────────────────────────────────────────────────────────────────
   STATISTIK BERANDA CONFIG HELPERS (Alumni & Mitra Perusahaan)
───────────────────────────────────────────────────────────────── */
export const DEFAULT_STATISTIK_CONFIG: StatistikConfig = {
  id: 'cfg_statistik',
  jumlahAlumni: '',
  jumlahMitra: '',
  updatedAt: new Date().toISOString()
};

export function getStatistikConfig(): StatistikConfig {
  const saved = localStorage.getItem('cdc_umk_statistik_config');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && 'jumlahAlumni' in parsed && 'jumlahMitra' in parsed) {
        return parsed;
      }
    } catch { }
  }
  return DEFAULT_STATISTIK_CONFIG;
}

export function saveStatistikConfig(config: Partial<StatistikConfig>): StatistikConfig {
  const current = getStatistikConfig();
  const updated: StatistikConfig = {
    ...current,
    ...config,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem('cdc_umk_statistik_config', JSON.stringify(updated));
  return updated;
}

// ═════════════════════════════════════════════════════════════
// INFOGRAFIS LAYANAN (CAMPUS HIRING, JOB FAIR, INTERNSHIP, DLL)
// ═════════════════════════════════════════════════════════════

export const SEED_INFOGRAFIS_LAYANAN: InfografisLayananItem[] = [];

export function getInfografisLayanan(kategori?: string): InfografisLayananItem[] {
  let list: InfografisLayananItem[] = [];
  const fromMem = MEMORY_DB['infografis_layanan'] as InfografisLayananItem[];
  if (Array.isArray(fromMem) && fromMem.length > 0) {
    list = fromMem;
  } else {
    const saved = localStorage.getItem('cdc_umk_infografis_layanan');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          list = purgeLegacyDummy(parsed);
          MEMORY_DB['infografis_layanan'] = list;
        }
      } catch (e) {
        console.error('Error parsing infografis layanan:', e);
      }
    }
    if (list.length === 0) {
      list = [...SEED_INFOGRAFIS_LAYANAN];
      MEMORY_DB['infografis_layanan'] = list;
    }
  }

  // Normalisasi seluruh item ke kategori 'event' jika ada data tersimpan kategori lama
  let hasOldCategory = false;
  list = list.map((item) => {
    if (item.kategori !== 'event') {
      hasOldCategory = true;
      return { ...item, kategori: 'event' };
    }
    return item;
  });
  if (hasOldCategory) {
    MEMORY_DB['infografis_layanan'] = list;
    try {
      localStorage.setItem('cdc_umk_infografis_layanan', JSON.stringify(list));
    } catch { /* ignore */ }
  }

  // Filter kategori jika diberikan
  if (kategori && kategori !== 'semua') {
    const norm = kategori.toLowerCase().trim();
    list = list.filter((item) => (item.kategori || '').toLowerCase().trim() === norm);
  }

  // Urutkan berdasarkan urutan ASC, lalu createdAt ASC
  return [...list].sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));
}

export function saveInfografisLayanan(items: InfografisLayananItem[]): void {
  MEMORY_DB['infografis_layanan'] = items;
  localStorage.setItem('cdc_umk_infografis_layanan', JSON.stringify(items));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cdc_infografis_updated'));
  }
}

export function addInfografisLayanan(data: Omit<InfografisLayananItem, 'id' | 'createdAt'>): InfografisLayananItem {
  const current = getInfografisLayanan();
  const newItem: InfografisLayananItem = {
    ...data,
    id: `info_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString()
  };
  const updated = [...current, newItem];
  saveInfografisLayanan(updated);
  return newItem;
}

export function updateInfografisLayanan(item: InfografisLayananItem): void {
  const current = getInfografisLayanan();
  const updated = current.map((i) => (i.id === item.id ? { ...item, updatedAt: new Date().toISOString() } : i));
  saveInfografisLayanan(updated);
}

export function deleteInfografisLayanan(id: string): void {
  const current = getInfografisLayanan();
  const updated = current.filter((i) => i.id !== id);
  saveInfografisLayanan(updated);
}

export function toggleHideInfografisLayanan(id: string): void {
  const current = getInfografisLayanan();
  const updated = current.map((i) => (i.id === id ? { ...i, isActive: !i.isActive, updatedAt: new Date().toISOString() } : i));
  saveInfografisLayanan(updated);
}

export function reorderInfografisLayanan(id: string, direction: 'up' | 'down'): void {
  const current = getInfografisLayanan();
  const target = current.find((i) => i.id === id);
  if (!target) return;

  // Filter item dalam kategori yang sama
  const categoryItems = current
    .filter((i) => i.kategori === target.kategori)
    .sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));

  const targetIdx = categoryItems.findIndex((i) => i.id === id);
  if (targetIdx === -1) return;

  if (direction === 'up' && targetIdx > 0) {
    const swapWith = categoryItems[targetIdx - 1];
    const tempUrutan = target.urutan;
    target.urutan = swapWith.urutan;
    swapWith.urutan = tempUrutan;
  } else if (direction === 'down' && targetIdx < categoryItems.length - 1) {
    const swapWith = categoryItems[targetIdx + 1];
    const tempUrutan = target.urutan;
    target.urutan = swapWith.urutan;
    swapWith.urutan = tempUrutan;
  }

  saveInfografisLayanan([...current]);
}
