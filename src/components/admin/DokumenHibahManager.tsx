/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * DokumenHibahManager — Admin Dashboard CDC UM Kendari
 * Mengelola:
 *   1. Panduan Hibah Karya Ilmiah Mahasiswa
 *   2. Proposal PKM Lolos Didanai
 *   3. Proposal PPK Ormawa Lolos Didanai
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Award,
  Users,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Check,
  ExternalLink,
  Eye,
  Download,
  FileText,
  Loader2,
  Share2
} from 'lucide-react';
import { DokumenHibah, JenisProgramHibah } from '../../types';
import { getFromDB, saveToDB, deleteInDB, FAKULTAS_LIST, PRODI_MAP } from '../../data';
import { uploadDocumentFile } from '../../services/dbService';
import { shareToWhatsApp } from '../../utils/shareUtils';

interface DokumenHibahManagerProps {
  fixedMode?: JenisProgramHibah;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onReloadData?: () => void;
}

const SKEMA_PRESETS: Record<JenisProgramHibah, string[]> = {
  panduan_hibah: [
    'Pedoman PKM',
    'Pedoman PPK Ormawa',
    'Pedoman P2MW',
    'Hibah Karya Ilmiah Internal',
    'Panduan Umum Simbelmawa'
  ],
  panduan_pkm: [
    'Pedoman Umum PKM',
    'Panduan PKM-RE',
    'Panduan PKM-RSH',
    'Panduan PKM-K',
    'Panduan PKM-PM',
    'Panduan PKM-PI',
    'Panduan PKM-KC',
    'Panduan PKM-KI',
    'Panduan PKM-VGK',
    'Panduan PKM-GFT',
    'Panduan PKM-AI',
    'Template Proposal PKM'
  ],
  proposal_pkm: [
    'PKM-RE',
    'PKM-RSH',
    'PKM-K',
    'PKM-PM',
    'PKM-PI',
    'PKM-KC',
    'PKM-KI',
    'PKM-VGK',
    'PKM-GFT',
    'PKM-AI'
  ],
  proposal_ppk_ormawa: [
    'Desa Binaan',
    'Desa Wirausaha',
    'Desa Cerdas',
    'Desa Sehat',
    'Desa Maritim',
    'Desa Digital',
    'Lingkungan & Energi'
  ]
};

const PROGRAM_META: Record<
  JenisProgramHibah,
  {
    heading: string;
    subtitle: string;
    addLabel: string;
    judulPlaceholder: string;
    skemaPlaceholder: string;
  }
> = {
  panduan_hibah: {
    heading: 'Panduan Hibah Karya Ilmiah Mahasiswa',
    subtitle: 'Kelola buku panduan, pedoman teknis, dan template hibah karya ilmiah mahasiswa.',
    addLabel: 'Tambah Panduan Hibah',
    judulPlaceholder: 'misal: Buku Panduan PKM Tahun 2025 Kemdiktisaintek',
    skemaPlaceholder: 'misal: Pedoman PKM, Pedoman PPK Ormawa, Hibah Internal...'
  },
  panduan_pkm: {
    heading: 'Panduan PKM (PDF & Word)',
    subtitle: 'Unggah dan kelola dokumen Panduan PKM dalam dua format sekaligus: PDF (.pdf) dan Microsoft Word (.doc/.docx).',
    addLabel: 'Tambah Panduan PKM',
    judulPlaceholder: 'misal: Panduan PKM Tahun 2026 Kemdiktisaintek',
    skemaPlaceholder: 'misal: Pedoman Umum PKM, Panduan PKM-RE, Template Proposal...'
  },
  proposal_pkm: {
    heading: 'Proposal PKM Lolos Didanai',
    subtitle: 'Kelola arsip proposal Program Kreativitas Mahasiswa (PKM) yang lolos didanai.',
    addLabel: 'Tambah Proposal PKM',
    judulPlaceholder: 'misal: Inovasi Biofilter Berbasis Limbah Cangkang Sawit...',
    skemaPlaceholder: 'misal: PKM-RE, PKM-RSH, PKM-K, PKM-PM...'
  },
  proposal_ppk_ormawa: {
    heading: 'Proposal PPK Ormawa Lolos Didanai',
    subtitle: 'Kelola arsip proposal PPK Ormawa mahasiswa yang lolos pendanaan nasional.',
    addLabel: 'Tambah Proposal PPK Ormawa',
    judulPlaceholder: 'misal: Pemberdayaan Masyarakat Pesisir Berbasis Digital...',
    skemaPlaceholder: 'misal: Desa Binaan, Desa Maritim, Desa Wirausaha...'
  }
};

export default function DokumenHibahManager({
  fixedMode,
  onNotify,
  onReloadData
}: DokumenHibahManagerProps) {
  const [items, setItems] = useState<DokumenHibah[]>([]);
  const [activeProgram, setActiveProgram] = useState<JenisProgramHibah>(fixedMode || 'panduan_hibah');
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [previewItem, setPreviewItem] = useState<DokumenHibah | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  // Form states
  const [jenisProgram, setJenisProgram] = useState<JenisProgramHibah>(fixedMode || 'panduan_hibah');
  const [judul, setJudul] = useState('');
  const [skema, setSkema] = useState('');
  const [tahun, setTahun] = useState(String(new Date().getFullYear()));
  const [ketuaPengusul, setKetuaPengusul] = useState('');
  const [ormawa, setOrmawa] = useState('');
  const [fakultas, setFakultas] = useState('');
  const [prodi, setProdi] = useState('');
  const [pembimbing, setPembimbing] = useState('');
  const [pendanaan, setPendanaan] = useState('Lolos Didanai Kemdiktisaintek');
  const [ringkasan, setRingkasan] = useState('');
  const [tipe, setTipe] = useState<'pdf' | 'link'>('pdf');
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [wordTipe, setWordTipe] = useState<'file' | 'link'>('file');
  const [wordUrl, setWordUrl] = useState('');
  const [wordFileName, setWordFileName] = useState('');
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [isUploadingWord, setIsUploadingWord] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  const reload = useCallback(() => {
    setItems(getFromDB<DokumenHibah>('dokumen_hibah'));
  }, []);

  useEffect(() => {
    if (fixedMode) {
      setActiveProgram(fixedMode);
      setJenisProgram(fixedMode);
    }
    reload();
  }, [fixedMode, reload]);

  useEffect(() => {
    const onUpdate = () => reload();
    const onSyncErr = (e: any) => {
      const detail = e?.detail;
      if (detail?.key === 'dokumen_hibah') {
        onNotify('error', `Gagal sinkron ke server: ${detail.message}`);
      }
    };
    window.addEventListener('cdc_data_updated', onUpdate);
    window.addEventListener('storage', onUpdate);
    window.addEventListener('cdc_sync_error', onSyncErr);
    return () => {
      window.removeEventListener('cdc_data_updated', onUpdate);
      window.removeEventListener('storage', onUpdate);
      window.removeEventListener('cdc_sync_error', onSyncErr);
    };
  }, [reload, onNotify]);

  const currentMode = fixedMode || activeProgram;
  const meta = PROGRAM_META[currentMode];

  const counts = useMemo(
    () => ({
      panduan_hibah: items.filter((i) => i.jenisProgram === 'panduan_hibah').length,
      panduan_pkm: items.filter((i) => i.jenisProgram === 'panduan_pkm').length,
      proposal_pkm: items.filter((i) => i.jenisProgram === 'proposal_pkm').length,
      proposal_ppk_ormawa: items.filter((i) => i.jenisProgram === 'proposal_ppk_ormawa').length
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      if (item.jenisProgram !== currentMode) return false;
      if (!q) return true;
      return (
        (item.judul || '').toLowerCase().includes(q) ||
        (item.skema || '').toLowerCase().includes(q) ||
        (item.ketuaPengusul || '').toLowerCase().includes(q) ||
        (item.ormawa || '').toLowerCase().includes(q) ||
        (item.prodi || '').toLowerCase().includes(q) ||
        (item.tahun || '').toLowerCase().includes(q)
      );
    });
  }, [items, currentMode, searchQuery]);

  const openModal = (item?: DokumenHibah) => {
    if (item) {
      setEditId(item.id);
      setJenisProgram(fixedMode || item.jenisProgram);
      setJudul(item.judul);
      setSkema(item.skema || '');
      setTahun(String(item.tahun || new Date().getFullYear()));
      setKetuaPengusul(item.ketuaPengusul || '');
      setOrmawa(item.ormawa || '');
      setFakultas(item.fakultas || '');
      setProdi(item.prodi || '');
      setPembimbing(item.pembimbing || '');
      setPendanaan(item.pendanaan || '');
      setRingkasan(item.ringkasan || '');
      setTipe(item.tipe || 'pdf');
      setPdfUrl(item.pdfUrl || '');
      setPdfFileName(item.pdfFileName || '');
      setLinkUrl(item.linkUrl || '');
      setWordTipe(item.wordTipe || (item.wordUrl && /^https?:\/\//i.test(item.wordUrl) ? 'link' : 'file'));
      setWordUrl(item.wordUrl || '');
      setWordFileName(item.wordFileName || '');
      setIsFeatured(!!item.isFeatured);
    } else {
      setEditId(null);
      setJenisProgram(currentMode);
      setJudul('');
      setSkema('');
      setTahun(String(new Date().getFullYear()));
      setKetuaPengusul('');
      setOrmawa('');
      setFakultas('');
      setProdi('');
      setPembimbing('');
      setPendanaan(currentMode === 'panduan_hibah' || currentMode === 'panduan_pkm' ? '' : 'Lolos Didanai Kemdiktisaintek');
      setRingkasan('');
      setTipe('pdf');
      setPdfUrl('');
      setPdfFileName('');
      setLinkUrl('');
      setWordTipe('file');
      setWordUrl('');
      setWordFileName('');
      setIsFeatured(false);
    }
    setShowModal(true);
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Gagal membaca file.'));
      reader.readAsDataURL(file);
    });

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      onNotify('error', 'File harus berformat PDF (.pdf)');
      e.target.value = '';
      return;
    }
    setIsUploadingPdf(true);
    try {
      const uploaded = await uploadDocumentFile(file);
      if (uploaded) {
        setPdfUrl(uploaded.url);
        setPdfFileName(uploaded.fileName);
        onNotify('success', `File PDF "${uploaded.fileName}" siap disimpan.`);
      } else {
        if (file.size > 1_500_000) {
          onNotify('info', 'File PDF > 1.5MB pada mode penyimpanan lokal berisiko melebihi batas browser. Disarankan kompres PDF atau gunakan Tautan URL.');
        }
        const dataUrl = await readFileAsDataUrl(file);
        setPdfUrl(dataUrl);
        setPdfFileName(file.name);
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Gagal mengunggah file PDF.');
    } finally {
      setIsUploadingPdf(false);
      e.target.value = '';
    }
  };

  const handleWordUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const isWordMime =
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (!isWordMime && !lowerName.endsWith('.doc') && !lowerName.endsWith('.docx')) {
      onNotify('error', 'File harus berformat Microsoft Word (.doc atau .docx)');
      e.target.value = '';
      return;
    }
    setIsUploadingWord(true);
    try {
      const uploaded = await uploadDocumentFile(file);
      if (uploaded) {
        setWordUrl(uploaded.url);
        setWordFileName(uploaded.fileName);
        onNotify('success', `File Word "${uploaded.fileName}" siap disimpan.`);
      } else {
        if (file.size > 1_500_000) {
          onNotify('info', 'File Word > 1.5MB pada mode penyimpanan lokal berisiko melebihi batas browser. Disarankan kompres dokumen atau gunakan Tautan URL.');
        }
        const dataUrl = await readFileAsDataUrl(file);
        setWordUrl(dataUrl);
        setWordFileName(file.name);
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Gagal mengunggah file Word.');
    } finally {
      setIsUploadingWord(false);
      e.target.value = '';
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !tahun.trim()) {
      onNotify('error', 'Judul dan Tahun wajib diisi.');
      return;
    }

    const effectiveProgram = fixedMode || jenisProgram;
    const hasPdf = tipe === 'pdf' ? !!pdfUrl : !!linkUrl.trim();
    const hasWord = wordTipe === 'file' ? !!wordUrl : !!wordUrl.trim();

    if (effectiveProgram === 'panduan_pkm') {
      if (!hasPdf && !hasWord) {
        onNotify('error', 'Harap unggah minimal satu dokumen Panduan PKM (format PDF atau Word).');
        return;
      }
    } else {
      if (tipe === 'pdf' && !pdfUrl && !hasWord) {
        onNotify('error', 'Harap unggah file PDF dokumen.');
        return;
      }
      if (tipe === 'link' && !linkUrl.trim() && !hasWord) {
        onNotify('error', 'Harap masukkan Tautan Link URL eksternal.');
        return;
      }
    }

    let currentList = getFromDB<DokumenHibah>('dokumen_hibah');
    if (isFeatured) {
      currentList = currentList.map((i) =>
        i.jenisProgram === effectiveProgram ? { ...i, isFeatured: false } : i
      );
    }

    const existing = editId ? currentList.find((i) => i.id === editId) : null;
    const now = new Date().toISOString();
    const generatedId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
          });

    const effectiveTipe: 'pdf' | 'link' = tipe === 'link' && linkUrl.trim() ? 'link' : 'pdf';
    const newItem: DokumenHibah = {
      id: editId || generatedId,
      jenisProgram: effectiveProgram,
      judul: judul.trim(),
      skema: skema.trim() || undefined,
      tahun: tahun.trim(),
      ketuaPengusul: ketuaPengusul.trim() || undefined,
      ormawa: ormawa.trim() || undefined,
      fakultas: fakultas.trim() || undefined,
      prodi: prodi.trim() || undefined,
      pembimbing: pembimbing.trim() || undefined,
      pendanaan: pendanaan.trim() || undefined,
      ringkasan: ringkasan.trim() || undefined,
      tipe: effectiveTipe,
      pdfUrl: tipe === 'pdf' && pdfUrl ? pdfUrl : undefined,
      pdfFileName: tipe === 'pdf' && pdfUrl ? (pdfFileName || `${judul.trim().replace(/\s+/g, '_')}.pdf`) : undefined,
      linkUrl: tipe === 'link' && linkUrl.trim() ? linkUrl.trim() : undefined,
      wordTipe: hasWord ? wordTipe : undefined,
      wordUrl: hasWord ? wordUrl.trim() : undefined,
      wordFileName: hasWord
        ? (wordFileName || (wordTipe === 'file' ? `${judul.trim().replace(/\s+/g, '_')}.docx` : undefined))
        : undefined,
      isFeatured,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const updated = editId
      ? currentList.map((i) => (i.id === editId ? newItem : i))
      : [newItem, ...currentList];

    saveToDB<DokumenHibah>('dokumen_hibah', updated);
    setItems(updated);
    if (!fixedMode) setActiveProgram(effectiveProgram);
    setShowModal(false);
    if (onReloadData) onReloadData();
    onNotify('success', editId ? 'Dokumen berhasil diperbarui.' : 'Dokumen baru berhasil disimpan.');
  };

  const handleSetFeatured = (item: DokumenHibah) => {
    const updated = getFromDB<DokumenHibah>('dokumen_hibah').map((i) =>
      i.jenisProgram === item.jenisProgram ? { ...i, isFeatured: i.id === item.id } : i
    );
    saveToDB<DokumenHibah>('dokumen_hibah', updated);
    setItems(updated);
    if (onReloadData) onReloadData();
    onNotify('success', `"${item.judul}" diset sebagai Dokumen Utama.`);
  };

  const handleDelete = (item: DokumenHibah) => {
    if (window.confirm(`Hapus dokumen "${item.judul}"?`)) {
      deleteInDB('dokumen_hibah', item.id);
      reload();
      if (onReloadData) onReloadData();
      onNotify('success', 'Dokumen berhasil dihapus.');
    }
  };

  const prodiSuggestions = fakultas ? PRODI_MAP[fakultas] || [] : [];
  const formMode = fixedMode || jenisProgram;

  return (
    <div className="space-y-6" id={`adm-hibah-${currentMode}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            {currentMode === 'panduan_hibah' || currentMode === 'panduan_pkm' ? (
              <BookOpen className="w-6 h-6 text-[#1E3A8A]" />
            ) : currentMode === 'proposal_pkm' ? (
              <Award className="w-6 h-6 text-[#1E3A8A]" />
            ) : (
              <Users className="w-6 h-6 text-[#1E3A8A]" />
            )}
            <span>{meta.heading}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">{meta.subtitle}</p>
        </div>
        <button
          onClick={() => openModal()}
          data-testid={`btn-add-${currentMode}`}
          className="px-4 py-2.5 bg-[#000066] hover:bg-[#1E3A8A] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{meta.addLabel}</span>
        </button>
      </div>

      {/* Sub-Tabs (only shown when fixedMode is not set) */}
      {!fixedMode && (
        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
          <button
            onClick={() => setActiveProgram('panduan_pkm')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeProgram === 'panduan_pkm'
                ? 'bg-[#000066] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Panduan PKM (PDF &amp; Word)</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeProgram === 'panduan_pkm' ? 'bg-[#F26522] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {counts.panduan_pkm}
            </span>
          </button>
          <button
            onClick={() => setActiveProgram('panduan_hibah')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeProgram === 'panduan_hibah'
                ? 'bg-[#000066] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Panduan Hibah Karya Ilmiah</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeProgram === 'panduan_hibah' ? 'bg-[#F26522] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {counts.panduan_hibah}
            </span>
          </button>
          <button
            onClick={() => setActiveProgram('proposal_pkm')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeProgram === 'proposal_pkm'
                ? 'bg-[#000066] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Proposal PKM Lolos Didanai</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeProgram === 'proposal_pkm' ? 'bg-[#F26522] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {counts.proposal_pkm}
            </span>
          </button>
          <button
            onClick={() => setActiveProgram('proposal_ppk_ormawa')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeProgram === 'proposal_ppk_ormawa'
                ? 'bg-[#000066] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Proposal PPK Ormawa Lolos</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeProgram === 'proposal_ppk_ormawa' ? 'bg-[#F26522] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {counts.proposal_ppk_ormawa}
            </span>
          </button>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari judul, skema, nama ketua, ormawa, prodi, atau tahun..."
          className="w-full text-xs sm:text-sm outline-none bg-transparent"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Judul Dokumen / Proposal</th>
                <th className="px-4 py-3">Skema</th>
                <th className="px-4 py-3">Pengusul / Prodi</th>
                <th className="px-4 py-3">Tahun</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Belum ada data pada menu {meta.heading}. Klik "{meta.addLabel}" untuk menambahkan.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800 flex items-center gap-2 max-w-[300px]">
                        <span className="truncate">{item.judul}</span>
                        {item.isFeatured && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full shrink-0 uppercase">
                            Featured
                          </span>
                        )}
                      </div>
                      {item.pendanaan && (
                        <div className="text-[11px] text-emerald-600 font-semibold">{item.pendanaan}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#000066] border border-blue-200 font-bold text-[10px]">
                        {item.skema || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">
                        {item.ketuaPengusul || item.ormawa || '-'}
                      </div>
                      {(item.prodi || item.fakultas) && (
                        <div className="text-[11px] text-slate-500">
                          {[item.prodi, item.fakultas].filter(Boolean).join(' • ')}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-700">{item.tahun}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        {item.pdfUrl && (
                          <span className="px-2 py-0.5 rounded font-extrabold text-[10px] uppercase bg-red-50 text-red-700 border border-red-200">
                            PDF
                          </span>
                        )}
                        {!item.pdfUrl && item.linkUrl && (
                          <span className="px-2 py-0.5 rounded font-extrabold text-[10px] uppercase bg-amber-50 text-amber-700 border border-amber-200">
                            Link PDF
                          </span>
                        )}
                        {item.wordUrl && (
                          <span className="px-2 py-0.5 rounded font-extrabold text-[10px] uppercase bg-blue-50 text-blue-700 border border-blue-200">
                            Word
                          </span>
                        )}
                        {!item.pdfUrl && !item.linkUrl && !item.wordUrl && (
                          <span className="px-2 py-0.5 rounded font-extrabold text-[10px] uppercase bg-slate-100 text-slate-500">
                            Kosong
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!item.isFeatured && (
                          <button
                            onClick={() => handleSetFeatured(item)}
                            className="text-[11px] text-emerald-700 font-bold px-2 py-1 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition cursor-pointer"
                            title="Jadikan Dokumen Utama"
                          >
                            Featured
                          </button>
                        )}
                        <button
                          onClick={() => setPreviewItem(item)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#1E3A8A] hover:bg-blue-50 transition cursor-pointer"
                          title="Pratinjau Dokumen"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openModal(item)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-[#000066] hover:bg-blue-50 transition cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-800">
                {editId ? `Edit ${meta.heading}` : meta.addLabel}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              {!fixedMode && (
                <div>
                  <label className="font-bold text-slate-700">Kategori Program *</label>
                  <select
                    value={jenisProgram}
                    onChange={(e) => setJenisProgram(e.target.value as JenisProgramHibah)}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="panduan_pkm">Panduan PKM (PDF &amp; Word)</option>
                    <option value="panduan_hibah">Panduan Hibah Karya Ilmiah Mahasiswa</option>
                    <option value="proposal_pkm">Proposal PKM Lolos Didanai</option>
                    <option value="proposal_ppk_ormawa">Proposal PPK Ormawa Lolos Didanai</option>
                  </select>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700">Judul Dokumen / Proposal *</label>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder={meta.judulPlaceholder}
                  className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Skema / Sub-Kategori</label>
                  <input
                    type="text"
                    list={`hibah-skema-presets-${formMode}`}
                    value={skema}
                    onChange={(e) => setSkema(e.target.value)}
                    placeholder={meta.skemaPlaceholder}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  />
                  <datalist id={`hibah-skema-presets-${formMode}`}>
                    {SKEMA_PRESETS[formMode].map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Tahun *</label>
                  <input
                    type="text"
                    value={tahun}
                    onChange={(e) => setTahun(e.target.value)}
                    placeholder="2025"
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                    required
                  />
                </div>
              </div>

              {formMode !== 'panduan_hibah' && formMode !== 'panduan_pkm' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700">Nama Ketua Tim / Pengusul</label>
                      <input
                        type="text"
                        value={ketuaPengusul}
                        onChange={(e) => setKetuaPengusul(e.target.value)}
                        placeholder="Nama mahasiswa ketua tim"
                        className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">
                        {formMode === 'proposal_ppk_ormawa' ? 'Nama Ormawa Pengusul' : 'Dosen Pendamping'}
                      </label>
                      <input
                        type="text"
                        value={formMode === 'proposal_ppk_ormawa' ? ormawa : pembimbing}
                        onChange={(e) =>
                          formMode === 'proposal_ppk_ormawa'
                            ? setOrmawa(e.target.value)
                            : setPembimbing(e.target.value)
                        }
                        placeholder={
                          formMode === 'proposal_ppk_ormawa'
                            ? 'misal: BEM Fakultas Teknik UMK'
                            : 'Nama dosen pendamping'
                        }
                        className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700">Fakultas</label>
                      <select
                        value={fakultas}
                        onChange={(e) => setFakultas(e.target.value)}
                        className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                      >
                        <option value="">-- Pilih Fakultas --</option>
                        {FAKULTAS_LIST.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">Program Studi</label>
                      <input
                        type="text"
                        list="hibah-prodi-suggestions"
                        value={prodi}
                        onChange={(e) => setProdi(e.target.value)}
                        placeholder="Nama program studi"
                        className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                      />
                      <datalist id="hibah-prodi-suggestions">
                        {prodiSuggestions.map((p) => (
                          <option key={p} value={p} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700">Keterangan Pendanaan</label>
                    <input
                      type="text"
                      value={pendanaan}
                      onChange={(e) => setPendanaan(e.target.value)}
                      placeholder="misal: Lolos Didanai Kemdiktisaintek 2025"
                      className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="font-bold text-slate-700">Ringkasan / Deskripsi (Opsional)</label>
                <textarea
                  rows={2}
                  value={ringkasan}
                  onChange={(e) => setRingkasan(e.target.value)}
                  placeholder="Deskripsi singkat panduan atau abstrak proposal..."
                  className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              {/* ── FORMAT 1: DOKUMEN PDF ── */}
              <div className="space-y-2.5 p-3.5 rounded-2xl border border-red-200/80 bg-red-50/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 text-[10px] font-extrabold uppercase">
                      PDF
                    </span>
                    <span>Dokumen Format PDF {formMode === 'panduan_pkm' ? '(Disarankan)' : '*'}</span>
                  </label>
                  <div className="flex items-center gap-4 text-[11px]">
                    <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="radio"
                        name={`dhTipe-${formMode}`}
                        checked={tipe === 'pdf'}
                        onChange={() => setTipe('pdf')}
                      />
                      Upload File
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="radio"
                        name={`dhTipe-${formMode}`}
                        checked={tipe === 'link'}
                        onChange={() => setTipe('link')}
                      />
                      Tautan URL
                    </label>
                  </div>
                </div>

                {tipe === 'pdf' ? (
                  <div className="bg-white p-3 rounded-xl border border-dashed border-red-200 space-y-2">
                    <input
                      type="file"
                      data-testid="input-pdf-upload"
                      accept=".pdf,application/pdf"
                      onChange={handlePdfUpload}
                      disabled={isUploadingPdf}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-red-600 file:text-white hover:file:bg-red-700 cursor-pointer"
                    />
                    {isUploadingPdf && (
                      <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Mengunggah file PDF...
                      </div>
                    )}
                    {pdfUrl && !isUploadingPdf && (
                      <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        <span className="font-bold flex items-center gap-1.5 min-w-0 truncate">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{pdfFileName || 'File PDF siap disimpan'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setPdfUrl(''); setPdfFileName(''); }}
                          className="text-rose-600 hover:text-rose-800 font-bold text-[11px] shrink-0 cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    type="url"
                    data-testid="input-pdf-link"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://drive.google.com/... (Tautan PDF)"
                    className="w-full px-3 py-2 bg-white border rounded-xl border-slate-300 focus:outline-none focus:border-red-500"
                  />
                )}
              </div>

              {/* ── FORMAT 2: DOKUMEN WORD (.DOC / .DOCX) ── */}
              <div className="space-y-2.5 p-3.5 rounded-2xl border border-blue-200/80 bg-blue-50/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-extrabold uppercase">
                      WORD
                    </span>
                    <span>
                      Dokumen Format Word (.doc / .docx){' '}
                      {formMode === 'panduan_pkm' ? '(Disarankan)' : '(Opsional)'}
                    </span>
                  </label>
                  <div className="flex items-center gap-4 text-[11px]">
                    <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="radio"
                        name={`dhWordTipe-${formMode}`}
                        checked={wordTipe === 'file'}
                        onChange={() => {
                          setWordTipe('file');
                          if (wordUrl && /^https?:\/\//i.test(wordUrl)) {
                            setWordUrl('');
                            setWordFileName('');
                          }
                        }}
                      />
                      Upload File
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="radio"
                        name={`dhWordTipe-${formMode}`}
                        checked={wordTipe === 'link'}
                        onChange={() => {
                          setWordTipe('link');
                          if (wordUrl && wordUrl.startsWith('data:')) {
                            setWordUrl('');
                            setWordFileName('');
                          }
                        }}
                      />
                      Tautan URL
                    </label>
                  </div>
                </div>

                {wordTipe === 'file' ? (
                  <div className="bg-white p-3 rounded-xl border border-dashed border-blue-200 space-y-2">
                    <input
                      type="file"
                      data-testid="input-word-upload"
                      accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleWordUpload}
                      disabled={isUploadingWord}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#1E3A8A] file:text-white hover:file:bg-[#000066] cursor-pointer"
                    />
                    {isUploadingWord && (
                      <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Mengunggah file Word...
                      </div>
                    )}
                    {wordUrl && !isUploadingWord && (
                      <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        <span className="font-bold flex items-center gap-1.5 min-w-0 truncate">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{wordFileName || 'File Word siap disimpan'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setWordUrl(''); setWordFileName(''); }}
                          className="text-rose-600 hover:text-rose-800 font-bold text-[11px] shrink-0 cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    type="url"
                    data-testid="input-word-link"
                    value={wordUrl}
                    onChange={(e) => {
                      setWordUrl(e.target.value);
                      if (!wordFileName) setWordFileName('');
                    }}
                    placeholder="https://drive.google.com/... (Tautan File Word)"
                    className="w-full px-3 py-2 bg-white border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  />
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800 pt-1">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded text-[#F26522]"
                />
                Jadikan Dokumen Utama (Tampil Pertama di Viewer Halaman Publik)
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95316] text-white font-bold shadow-sm transition cursor-pointer"
                >
                  Simpan Dokumen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pratinjau Admin */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#000066] to-[#1E3A8A] text-white p-5 flex items-start justify-between">
              <div>
                <div className="text-xs text-blue-200 font-semibold">
                  {[previewItem.skema, previewItem.tahun].filter(Boolean).join(' • ')}
                </div>
                <h3 className="text-base sm:text-lg font-bold mt-1">{previewItem.judul}</h3>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              {previewItem.pdfUrl ? (
                <iframe
                  src={`${previewItem.pdfUrl}#toolbar=1`}
                  title={previewItem.judul}
                  className="w-full h-[420px] rounded-xl border border-slate-200"
                />
              ) : previewItem.linkUrl ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-3">
                  <p className="text-xs text-slate-600 break-all">{previewItem.linkUrl}</p>
                  <a
                    href={previewItem.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F26522] text-white text-xs font-bold"
                  >
                    <ExternalLink className="w-4 h-4" /> Buka Tautan PDF
                  </a>
                </div>
              ) : previewItem.wordUrl ? (
                <div className="p-8 bg-blue-50/50 rounded-2xl border border-blue-200 text-center space-y-3">
                  <FileText className="w-10 h-10 text-[#1E3A8A] mx-auto" />
                  <p className="text-sm font-bold text-slate-800">
                    Dokumen tersedia dalam format Microsoft Word
                  </p>
                  <p className="text-xs text-slate-600 break-all">
                    {previewItem.wordFileName || 'Dokumen Word (.doc / .docx)'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Pratinjau langsung hanya tersedia untuk format PDF. Gunakan tombol Unduh Word di bawah untuk membuka dokumen.
                  </p>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400">Dokumen belum tersedia.</div>
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {previewItem.jenisProgram === 'panduan_pkm' && (
                  <button
                    type="button"
                    onClick={() => {
                      const origin = typeof window !== 'undefined' ? window.location.origin : '';
                      const formats: string[] = [];
                      if (previewItem.pdfUrl || previewItem.linkUrl) formats.push('PDF');
                      if (previewItem.wordUrl) formats.push('Word');
                      shareToWhatsApp({
                        type: 'dokumen',
                        title: `Panduan PKM: ${previewItem.judul}`,
                        summary: previewItem.ringkasan,
                        formats,
                        url: `${origin}/simbelmawa/panduan-pkm?doc=${encodeURIComponent(previewItem.id)}`
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebd59] text-white text-xs font-bold cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Bagikan WA
                  </button>
                )}
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {previewItem.pdfUrl && (
                  <a
                    href={previewItem.pdfUrl}
                    download={previewItem.pdfFileName || `${previewItem.judul.replace(/\s+/g, '_')}.pdf`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                  >
                    <Download className="w-4 h-4" /> Unduh PDF
                  </a>
                )}
                {!previewItem.pdfUrl && previewItem.linkUrl && (
                  <a
                    href={previewItem.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                  >
                    <ExternalLink className="w-4 h-4" /> Buka PDF
                  </a>
                )}
                {previewItem.wordUrl && (
                  previewItem.wordTipe === 'link' || /^https?:\/\//i.test(previewItem.wordUrl) ? (
                    <a
                      href={previewItem.wordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#000066] text-white text-xs font-bold"
                    >
                      <ExternalLink className="w-4 h-4" /> Buka Word
                    </a>
                  ) : (
                    <a
                      href={previewItem.wordUrl}
                      download={previewItem.wordFileName || `${previewItem.judul.replace(/\s+/g, '_')}.docx`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#000066] text-white text-xs font-bold"
                    >
                      <Download className="w-4 h-4" /> Unduh Word
                    </a>
                  )
                )}
                <button
                  onClick={() => setPreviewItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
