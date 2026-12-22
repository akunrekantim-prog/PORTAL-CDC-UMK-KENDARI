/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * DokumenHibahView — Portal CDC UM Kendari
 * ─────────────────────────────────────────────────────────────────
 * Tampilan publik arsip & panduan Simbelmawa UM Kendari:
 *   1. Panduan Hibah Karya Ilmiah Mahasiswa (`mode="panduan_hibah"`)
 *   2. Proposal Program Kreativitas Mahasiswa (PKM) Lolos Didanai (`mode="proposal_pkm"`)
 *   3. Proposal PPK Ormawa Mahasiswa Lolos Didanai (`mode="proposal_ppk_ormawa"`)
 *
 * Konsisten dengan palet resmi CDC UM Kendari (Navy #000066 / #1E3A8A,
 * Orange #F26522, Emerald #10B981) dan modeling PDF Viewer + Daftar Dokumen.
 */

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { DokumenHibah, JenisProgramHibah } from '../../types';
import { getFromDB } from '../../data';
import SocialShareBar, { WhatsAppWaIcon } from '../ui/SocialShareBar';
import { shareToWhatsApp } from '../../utils/shareUtils';
import {
  ChevronRight,
  FileText,
  Download,
  ExternalLink,
  Search,
  X,
  Users,
  Calendar,
  CheckCircle2,
  UserCheck,
  Building2
} from 'lucide-react';

interface DokumenHibahViewProps {
  mode: JenisProgramHibah;
  setTab: (tab: string) => void;
}

const HIBAH_CONFIG: Record<
  JenisProgramHibah,
  {
    breadcrumb: string;
    title: string;
    description: string;
    portalUrl: string;
    portalLabel: string;
    emptyTitle: string;
    emptyDesc: string;
    skemaLabel: string;
  }
> = {
  panduan_hibah: {
    breadcrumb: 'Panduan Hibah Karya Ilmiah Mahasiswa',
    title: 'PANDUAN HIBAH KARYA ILMIAH MAHASISWA',
    description:
      'Kumpulan buku panduan, pedoman teknis penyusunan, dan format proposal hibah karya ilmiah mahasiswa tingkat nasional maupun internal Universitas Muhammadiyah Kendari.',
    portalUrl: 'https://simbelmawa.kemdiktisaintek.go.id/',
    portalLabel: 'Portal Simbelmawa',
    emptyTitle: 'Belum Ada Panduan Hibah Tersedia',
    emptyDesc: 'Panduan hibah karya ilmiah mahasiswa yang diunggah admin akan tampil beserta pratinjau PDF di halaman ini.',
    skemaLabel: 'Kategori Panduan'
  },
  panduan_pkm: {
    breadcrumb: 'Panduan PKM (PDF & Word)',
    title: 'PANDUAN PKM (PDF & WORD)',
    description:
      'Dokumen resmi Panduan Program Kreativitas Mahasiswa (PKM) Universitas Muhammadiyah Kendari yang tersedia dalam dua format: PDF dan Microsoft Word (.doc/.docx). Mudah diunduh dan dibagikan ke WhatsApp maupun media sosial.',
    portalUrl: 'https://simbelmawa.kemdiktisaintek.go.id/pkm',
    portalLabel: 'Portal PKM Simbelmawa',
    emptyTitle: 'Belum Ada Panduan PKM Tersedia',
    emptyDesc: 'Panduan PKM format PDF dan Word yang diunggah admin akan tampil beserta tombol unduh dan bagikan di halaman ini.',
    skemaLabel: 'Kategori Panduan'
  },
  proposal_pkm: {
    breadcrumb: 'Proposal PKM Lolos Didanai',
    title: 'PROPOSAL PKM LOLOS DIDANAI',
    description:
      'Repositori arsip proposal Program Kreativitas Mahasiswa (PKM) Universitas Muhammadiyah Kendari yang berhasil lolos seleksi pendanaan sebagai referensi mahasiswa.',
    portalUrl: 'https://simbelmawa.kemdiktisaintek.go.id/pkm',
    portalLabel: 'Portal PKM Simbelmawa',
    emptyTitle: 'Belum Ada Proposal PKM Lolos Didanai',
    emptyDesc: 'Arsip proposal PKM lolos didanai yang diunggah admin akan tampil beserta pratinjau PDF di halaman ini.',
    skemaLabel: 'Skema PKM'
  },
  proposal_ppk_ormawa: {
    breadcrumb: 'Proposal PPK Ormawa Lolos Didanai',
    title: 'PROPOSAL PPK ORMAWA LOLOS DIDANAI',
    description:
      'Repositori arsip proposal Program Penguatan Kapasitas Organisasi Kemahasiswaan (PPK Ormawa) UM Kendari yang berhasil lolos pendanaan nasional.',
    portalUrl: 'https://ppkormawa.kemdiktisaintek.go.id/',
    portalLabel: 'Portal PPK Ormawa',
    emptyTitle: 'Belum Ada Proposal PPK Ormawa Lolos Didanai',
    emptyDesc: 'Arsip proposal PPK Ormawa lolos didanai yang diunggah admin akan tampil beserta pratinjau PDF di halaman ini.',
    skemaLabel: 'Topik / Skema'
  }
};

const MODE_ROUTE: Record<JenisProgramHibah, string> = {
  panduan_hibah: '/simbelmawa/panduan-hibah',
  panduan_pkm: '/simbelmawa/panduan-pkm',
  proposal_pkm: '/simbelmawa/proposal-pkm',
  proposal_ppk_ormawa: '/simbelmawa/proposal-ppk-ormawa'
};

function getAvailableFormats(doc: DokumenHibah): string[] {
  const formats: string[] = [];
  if (doc.pdfUrl || doc.linkUrl) formats.push('PDF');
  if (doc.wordUrl) formats.push('Word');
  return formats;
}

function getShareUrl(mode: JenisProgramHibah, doc?: DokumenHibah | null): string {
  if (typeof window === 'undefined') return MODE_ROUTE[mode];
  const base = `${window.location.origin}${MODE_ROUTE[mode]}`;
  return doc ? `${base}?doc=${encodeURIComponent(doc.id)}` : base;
}

export default function DokumenHibahView({ mode, setTab }: DokumenHibahViewProps) {
  const cfg = HIBAH_CONFIG[mode];
  const [items, setItems] = useState<DokumenHibah[]>([]);
  const [activeItem, setActiveItem] = useState<DokumenHibah | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTahun, setSelectedTahun] = useState('semua');
  const [selectedSkema, setSelectedSkema] = useState('semua');
  const viewerRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(() => {
    const list = getFromDB<DokumenHibah>('dokumen_hibah').filter(
      (item) => item.jenisProgram === mode
    );
    setItems(list);
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const requestedDocId = params?.get('doc');
    const requestedDoc = requestedDocId ? list.find((d) => d.id === requestedDocId) : null;
    const featured = requestedDoc || list.find((d) => d.isFeatured) || list.find((d) => !!d.pdfUrl) || list[0] || null;
    setActiveItem((prev) => {
      if (prev && list.some((i) => i.id === prev.id)) {
        return list.find((i) => i.id === prev.id) || featured;
      }
      return featured;
    });
  }, [mode]);

  useEffect(() => {
    setActiveItem(null);
    setSearchQuery('');
    setSelectedTahun('semua');
    setSelectedSkema('semua');
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onUpdate = () => loadData();
    window.addEventListener('cdc_data_updated', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener('cdc_data_updated', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, [loadData]);

  const availableYears = useMemo(() => {
    return Array.from(new Set(items.map((i) => String(i.tahun || '').trim()).filter(Boolean))).sort((a, b) =>
      b.localeCompare(a)
    );
  }, [items]);

  const availableSkemas = useMemo(() => {
    return Array.from(new Set(items.map((i) => String(i.skema || '').trim()).filter(Boolean))).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      const matchSearch =
        !q ||
        (item.judul || '').toLowerCase().includes(q) ||
        (item.skema || '').toLowerCase().includes(q) ||
        (item.ketuaPengusul || '').toLowerCase().includes(q) ||
        (item.ormawa || '').toLowerCase().includes(q) ||
        (item.prodi || '').toLowerCase().includes(q) ||
        (item.fakultas || '').toLowerCase().includes(q);
      const matchTahun = selectedTahun === 'semua' || String(item.tahun || '') === selectedTahun;
      const matchSkema = selectedSkema === 'semua' || (item.skema || '') === selectedSkema;
      return matchSearch && matchTahun && matchSkema;
    });
  }, [items, searchQuery, selectedTahun, selectedSkema]);

  const handleSelectItem = (item: DokumenHibah) => {
    setActiveItem(item);
    if (viewerRef.current) {
      viewerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800 pb-24" id={`dokumen-hibah-${mode}`}>
      {/* ── BREADCRUMB & PORTAL LINK STRIP ── */}
      <div className="bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs">
          <nav className="flex items-center gap-1.5 text-slate-500 font-medium flex-wrap">
            <button
              onClick={() => setTab('beranda')}
              className="hover:text-[#F26522] transition-colors font-semibold cursor-pointer"
            >
              Beranda
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-600 font-medium">Simbelmawa</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#000066] font-bold">{cfg.breadcrumb}</span>
          </nav>

          <a
            href={cfg.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F26522] hover:bg-[#F26522] hover:text-white text-xs font-bold self-start sm:self-auto transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>{cfg.portalLabel}</span>
          </a>
        </div>
      </div>

      {/* ── HERO / TITLE SECTION ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-center space-y-3">
        <h1 className="text-2xl sm:text-4xl font-black text-[#000066] tracking-tight">
          {cfg.title}
        </h1>
        <div className="h-1.5 w-24 bg-[#F26522] rounded-full mx-auto" />
        <p className="text-slate-600 text-sm max-w-2xl mx-auto">
          {cfg.description}
        </p>

        <div className="pt-2 flex justify-center">
          <SocialShareBar
            type="dokumen"
            title={activeItem ? `${cfg.breadcrumb}: ${activeItem.judul}` : `${cfg.breadcrumb} - CDC UM Kendari`}
            summary={activeItem?.ringkasan || cfg.description}
            formats={activeItem ? getAvailableFormats(activeItem) : (mode === 'panduan_pkm' ? ['PDF', 'Word'] : undefined)}
            url={getShareUrl(mode, activeItem)}
            className="justify-center"
          />
        </div>

        {/* Counter Stats */}
        <div className="pt-5 pb-2 flex items-center justify-center gap-8 sm:gap-16">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-black text-[#000066]">
              {items.length}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Total Dokumen
            </div>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-black text-[#10B981]">
              {availableYears[0] || new Date().getFullYear()}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Tahun Terbaru
            </div>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-black text-[#F26522]">
              {availableSkemas.length || 1}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              {cfg.skemaLabel}
            </div>
          </div>
        </div>
      </div>

      {/* ── ACTIVE DOCUMENT PDF VIEWER BOX ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10" ref={viewerRef}>
        {activeItem ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Viewer Top Header */}
            <div className="bg-gradient-to-r from-[#000066] via-[#1E3A8A] to-[#1E3A8A] text-white px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {activeItem.skema && (
                    <span className="px-2.5 py-0.5 rounded-md bg-white/20 text-white font-bold text-xs border border-white/20">
                      {activeItem.skema}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-md bg-[#F26522] text-white font-bold text-xs inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {activeItem.tahun}
                  </span>
                  {activeItem.pendanaan && (
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/25 text-emerald-100 border border-emerald-300/30 font-bold text-xs inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {activeItem.pendanaan}
                    </span>
                  )}
                  {activeItem.isFeatured && (
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 text-amber-200 border border-amber-300/30 font-bold text-xs">
                      Dokumen Utama
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                  {activeItem.judul}
                </h2>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-blue-100">
                  {activeItem.ketuaPengusul && (
                    <span className="inline-flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-orange-300" />
                      Ketua: <strong className="text-white">{activeItem.ketuaPengusul}</strong>
                    </span>
                  )}
                  {activeItem.ormawa && (
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-orange-300" />
                      Ormawa: <strong className="text-white">{activeItem.ormawa}</strong>
                    </span>
                  )}
                  {(activeItem.prodi || activeItem.fakultas) && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-orange-300" />
                      {[activeItem.prodi, activeItem.fakultas].filter(Boolean).join(' • ')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {activeItem.pdfUrl && (
                  <a
                    href={activeItem.pdfUrl}
                    download={activeItem.pdfFileName || `${activeItem.judul.replace(/\s+/g, '_')}.pdf`}
                    data-testid="btn-download-pdf"
                    className="inline-flex items-center justify-center gap-2 bg-[#F26522] hover:bg-[#d95316] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm min-h-[40px]"
                  >
                    <Download className="w-4 h-4 shrink-0" /> Unduh PDF
                  </a>
                )}
                {!activeItem.pdfUrl && activeItem.linkUrl && (
                  <a
                    href={activeItem.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="btn-open-pdf-link"
                    className="inline-flex items-center justify-center gap-2 bg-[#F26522] hover:bg-[#d95316] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm min-h-[40px]"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" /> Unduh / Buka PDF
                  </a>
                )}
                {activeItem.wordUrl && (
                  activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? (
                    <a
                      href={activeItem.wordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="btn-open-word-link"
                      className="inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm min-h-[40px]"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" /> Unduh / Buka Word
                    </a>
                  ) : (
                    <a
                      href={activeItem.wordUrl}
                      download={activeItem.wordFileName || `${activeItem.judul.replace(/\s+/g, '_')}.docx`}
                      data-testid="btn-download-word"
                      className="inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm min-h-[40px]"
                    >
                      <Download className="w-4 h-4 shrink-0" /> Unduh Word
                    </a>
                  )
                )}
                <button
                  type="button"
                  data-testid="btn-share-wa-viewer"
                  onClick={() =>
                    shareToWhatsApp({
                      type: 'dokumen',
                      title: `${cfg.breadcrumb}: ${activeItem.judul}`,
                      summary: activeItem.ringkasan || cfg.description,
                      formats: getAvailableFormats(activeItem),
                      url: getShareUrl(mode, activeItem)
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebd59] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm cursor-pointer min-h-[40px]"
                >
                  <WhatsAppWaIcon className="w-4 h-4" /> Bagikan WA
                </button>
              </div>
            </div>

            {/* Strip Info Format & Berbagi */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">Format Tersedia:</span>
                {(activeItem.pdfUrl || activeItem.linkUrl) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-bold text-[11px]">
                    PDF {activeItem.pdfFileName ? `• ${activeItem.pdfFileName}` : ''}
                  </span>
                )}
                {activeItem.wordUrl && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[11px]">
                    Word {activeItem.wordFileName ? `• ${activeItem.wordFileName}` : '(.doc/.docx)'}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                Gunakan tombol di atas untuk mengunduh atau membagikan tautan panduan ini.
              </span>
            </div>

            {activeItem.ringkasan && (
              <div className="px-6 py-4 bg-white border-b border-slate-200 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeItem.ringkasan}
              </div>
            )}

            {/* Viewer Frame */}
            {activeItem.pdfUrl ? (
              <div className="w-full h-[420px] sm:h-[660px] bg-slate-900">
                <iframe
                  src={`${activeItem.pdfUrl}#toolbar=1&navpanes=1&scrollbar=1`}
                  title={activeItem.judul}
                  className="w-full h-full border-none"
                />
              </div>
            ) : activeItem.linkUrl ? (
              <div className="bg-slate-50 p-10 text-center space-y-4">
                <FileText className="w-12 h-12 text-[#F26522] mx-auto" />
                <h3 className="text-lg font-bold text-slate-800">{activeItem.judul}</h3>
                <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto">
                  Dokumen ini tersedia melalui tautan eksternal resmi. Klik tombol di bawah untuk mengunduh atau membuka dokumen.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={activeItem.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#F26522] hover:bg-[#d95316] text-white font-bold px-6 py-3 rounded-xl transition shadow-md text-xs sm:text-sm"
                  >
                    Buka Tautan PDF <ExternalLink className="w-4 h-4" />
                  </a>
                  {activeItem.wordUrl && (
                    <a
                      href={activeItem.wordUrl}
                      download={activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? undefined : (activeItem.wordFileName || `${activeItem.judul.replace(/\s+/g, '_')}.docx`)}
                      target={activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? '_blank' : undefined}
                      rel={activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-[#000066] text-white font-bold px-6 py-3 rounded-xl transition shadow-md text-xs sm:text-sm"
                    >
                      <Download className="w-4 h-4" /> Unduh Format Word
                    </a>
                  )}
                </div>
              </div>
            ) : activeItem.wordUrl ? (
              <div className="bg-blue-50/40 p-10 text-center space-y-4">
                <FileText className="w-12 h-12 text-[#1E3A8A] mx-auto" />
                <h3 className="text-lg font-bold text-slate-800">{activeItem.judul}</h3>
                <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto">
                  Panduan ini tersedia dalam format Microsoft Word ({activeItem.wordFileName || '.doc/.docx'}). Klik tombol di bawah untuk mengunduh dan membukanya.
                </p>
                <a
                  href={activeItem.wordUrl}
                  download={activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? undefined : (activeItem.wordFileName || `${activeItem.judul.replace(/\s+/g, '_')}.docx`)}
                  target={activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? '_blank' : undefined}
                  rel={activeItem.wordTipe === 'link' || /^https?:\/\//i.test(activeItem.wordUrl) ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-[#000066] text-white font-bold px-6 py-3 rounded-xl transition shadow-md text-xs sm:text-sm"
                >
                  <Download className="w-4 h-4" /> Unduh Format Word
                </a>
              </div>
            ) : (
              <div className="p-10 text-center text-slate-400 text-sm">
                File dokumen belum tersedia untuk pratinjau.
              </div>
            )}

            {/* Bar Bagikan Media Sosial Lengkap di dalam Card Viewer */}
            <div className="px-5 py-4 bg-white border-t border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <span className="text-xs font-bold text-slate-700 shrink-0">
                Bagikan panduan ini ke media sosial:
              </span>
              <SocialShareBar
                type="dokumen"
                title={`${cfg.breadcrumb}: ${activeItem.judul}`}
                summary={activeItem.ringkasan || cfg.description}
                formats={getAvailableFormats(activeItem)}
                url={getShareUrl(mode, activeItem)}
              />
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs max-w-lg mx-auto space-y-4">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">{cfg.emptyTitle}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{cfg.emptyDesc}</p>
            <a
              href={cfg.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#000066] hover:bg-[#1E3A8A] text-white text-xs font-bold rounded-xl transition"
            >
              <span>Kunjungi {cfg.portalLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* ── SEARCH, FILTER & DAFTAR DOKUMEN ── */}
      {items.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul, skema, ketua pengusul, ormawa, atau prodi..."
                className="w-full pl-10 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium">Tahun:</span>
                <select
                  value={selectedTahun}
                  onChange={(e) => setSelectedTahun(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#1E3A8A]"
                >
                  <option value="semua">Semua Tahun</option>
                  {availableYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {availableSkemas.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 font-medium">{cfg.skemaLabel}:</span>
                  <select
                    value={selectedSkema}
                    onChange={(e) => setSelectedSkema(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="semua">Semua</option>
                    {availableSkemas.map((sk) => (
                      <option key={sk} value={sk}>
                        {sk}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((doc) => {
              const isSelected = activeItem?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => handleSelectItem(doc)}
                  className={`rounded-2xl border p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-blue-50/50 border-[#000066] ring-2 ring-[#000066]/15 shadow-md'
                      : 'bg-white border-slate-200 hover:border-[#1E3A8A] hover:shadow-md'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#000066] border border-blue-200 font-extrabold text-[11px]">
                        {doc.skema || (mode === 'panduan_hibah' ? 'Panduan' : 'Simbelmawa')}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-orange-50 text-[#F26522] border border-orange-200 font-bold text-[11px]">
                        {doc.tahun}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug line-clamp-2">
                      {doc.judul}
                    </h3>

                    <div className="space-y-1 text-xs text-slate-600">
                      {doc.ketuaPengusul && (
                        <div className="truncate">
                          <span className="text-slate-400">Ketua:</span>{' '}
                          <span className="font-semibold text-slate-700">{doc.ketuaPengusul}</span>
                        </div>
                      )}
                      {doc.ormawa && (
                        <div className="truncate">
                          <span className="text-slate-400">Ormawa:</span>{' '}
                          <span className="font-semibold text-slate-700">{doc.ormawa}</span>
                        </div>
                      )}
                      {(doc.prodi || doc.fakultas) && (
                        <div className="truncate text-slate-500">
                          {[doc.prodi, doc.fakultas].filter(Boolean).join(' • ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-bold ${
                          isSelected ? 'text-[#F26522]' : 'text-[#1E3A8A]'
                        }`}
                      >
                        {isSelected ? 'Sedang Ditampilkan' : 'Lihat Pratinjau'}
                      </span>
                      <div className="flex items-center gap-1">
                        {(doc.pdfUrl || doc.linkUrl) && (
                          <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-bold text-[10px] uppercase">
                            PDF
                          </span>
                        )}
                        {doc.wordUrl && (
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px] uppercase">
                            Word
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {doc.pdfUrl && (
                        <a
                          href={doc.pdfUrl}
                          download={doc.pdfFileName || `${doc.judul.replace(/\s+/g, '_')}.pdf`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] transition"
                        >
                          <Download className="w-3 h-3" /> PDF
                        </a>
                      )}
                      {!doc.pdfUrl && doc.linkUrl && (
                        <a
                          href={doc.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] transition"
                        >
                          <ExternalLink className="w-3 h-3" /> PDF
                        </a>
                      )}
                      {doc.wordUrl && (
                        doc.wordTipe === 'link' || /^https?:\/\//i.test(doc.wordUrl) ? (
                          <a
                            href={doc.wordUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#000066] text-white font-bold text-[11px] transition"
                          >
                            <ExternalLink className="w-3 h-3" /> Word
                          </a>
                        ) : (
                          <a
                            href={doc.wordUrl}
                            download={doc.wordFileName || `${doc.judul.replace(/\s+/g, '_')}.docx`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#000066] text-white font-bold text-[11px] transition"
                          >
                            <Download className="w-3 h-3" /> Word
                          </a>
                        )
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          shareToWhatsApp({
                            type: 'dokumen',
                            title: `${cfg.breadcrumb}: ${doc.judul}`,
                            summary: doc.ringkasan || cfg.description,
                            formats: getAvailableFormats(doc),
                            url: getShareUrl(mode, doc)
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebd59] text-white font-bold text-[11px] transition cursor-pointer ml-auto"
                        title="Bagikan ke WhatsApp"
                      >
                        <WhatsAppWaIcon className="w-3.5 h-3.5" /> WA
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
