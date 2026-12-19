/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LaporanProdiView — Portal CDC UM Kendari
 * ─────────────────────────────────────────────────────────────────
 * Tampilan publik per Fakultas & Program Studi untuk:
 *   1. Laporan Tracer Study Tiap Prodi (`mode="tracer_study"`)
 *   2. Laporan Survey Kepuasan Pengguna Lulusan Tiap Prodi (`mode="survei_kepuasan"`)
 *
 * Mengadopsi palet warna & modeling kartu Fakultas/Prodi resmi CDC UM Kendari
 * (Deep Navy #000066 / #1E3A8A, Orange #F26522, Emerald #10B981).
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { JenisLaporanProdi, LaporanProdi } from '../../types';
import { getFromDB, FAKULTAS_LOGO_MAP, FAKULTAS_KODE_MAP } from '../../data';
import SocialShareBar from '../ui/SocialShareBar';
import {
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
  FileText,
  Download,
  Building,
  X,
  Calendar
} from 'lucide-react';

interface LaporanProdiViewProps {
  mode: JenisLaporanProdi;
  setTab: (tab: string) => void;
}

const MODE_CONFIG: Record<
  JenisLaporanProdi,
  {
    breadcrumb: string;
    title: string;
    description: string;
    portalUrl: string;
    portalLabel: string;
    emptyTitle: string;
    emptyDesc: string;
  }
> = {
  tracer_study: {
    breadcrumb: 'Laporan Tracer Study Tiap Prodi',
    title: 'LAPORAN TRACER STUDY TIAP PRODI',
    description:
      'Laporan hasil penelusuran alumni (Tracer Study) per Program Studi di lingkungan Universitas Muhammadiyah Kendari sebagai bahan evaluasi mutu lulusan dan akreditasi.',
    portalUrl: 'https://tracerstudy.umkendari.ac.id/',
    portalLabel: 'Portal Tracer Study UMK',
    emptyTitle: 'Belum Ada Laporan Tracer Study Prodi',
    emptyDesc: 'Laporan Tracer Study per program studi yang diunggah admin akan tampil terkelompok per fakultas di halaman ini.'
  },
  survei_kepuasan: {
    breadcrumb: 'Laporan Survei Kepuasan Pengguna Lulusan Tiap Prodi',
    title: 'LAPORAN SURVEI KEPUASAN PENGGUNA LULUSAN',
    description:
      'Laporan hasil survei kepuasan pengguna lulusan (stakeholder/mitra kerja) per Program Studi di Universitas Muhammadiyah Kendari terhadap kompetensi dan kinerja alumni.',
    portalUrl: 'https://bit.ly/SurveiKepuasanPenggunaLulusanPspUMKendari',
    portalLabel: 'Isi Survei Pengguna Lulusan',
    emptyTitle: 'Belum Ada Laporan Survei Kepuasan Prodi',
    emptyDesc: 'Laporan survei kepuasan pengguna lulusan per program studi yang diunggah admin akan tampil terkelompok per fakultas di halaman ini.'
  }
};

function normalizeFakultasName(raw: string): string {
  const map: Record<string, string> = {
    'Fakultas Ekonomi': 'Fakultas Ekonomi dan Bisnis Islam',
    'Fakultas Keguruan & Ilmu Pendidikan': 'Fakultas Keguruan dan Ilmu Pendidikan',
    'Fakultas Perikanan & Ilmu Kelautan': 'Fakultas Perikanan dan Ilmu Kelautan',
    'Fakultas Ilmu Sosial & Ilmu Politik': 'Fakultas Ilmu Sosial dan Ilmu Politik'
  };
  return map[raw] || raw;
}

export default function LaporanProdiView({ mode, setTab }: LaporanProdiViewProps) {
  const cfg = MODE_CONFIG[mode];
  const [items, setItems] = useState<LaporanProdi[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenjang, setSelectedJenjang] = useState<string>('semua');
  const [selectedTahun, setSelectedTahun] = useState<string>('semua');
  const [expandedFaculties, setExpandedFaculties] = useState<Record<string, boolean>>({});
  const [selectedDoc, setSelectedDoc] = useState<LaporanProdi | null>(null);

  const loadData = useCallback(() => {
    const list = getFromDB<LaporanProdi>('laporan_prodi').filter(
      (item) => item.jenisLaporan === mode
    );
    setItems(list);
    const expanded: Record<string, boolean> = {};
    list.forEach((item) => {
      expanded[normalizeFakultasName(item.fakultas)] = true;
    });
    setExpandedFaculties(expanded);
  }, [mode]);

  useEffect(() => {
    loadData();
    setSelectedDoc(null);
    setSearchQuery('');
    setSelectedJenjang('semua');
    setSelectedTahun('semua');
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
    const years = Array.from(new Set(items.map((i) => String(i.tahun || '').trim()).filter(Boolean)));
    return years.sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const qNorm = q.replace(/&/g, 'dan');
    return items.filter((item) => {
      const fakNorm = normalizeFakultasName(item.fakultas || '').toLowerCase().replace(/&/g, 'dan');
      const prodiNorm = (item.prodi || '').toLowerCase().replace(/&/g, 'dan');
      const judulNorm = (item.judul || '').toLowerCase();

      const matchSearch =
        !q ||
        prodiNorm.includes(q) ||
        prodiNorm.includes(qNorm) ||
        fakNorm.includes(q) ||
        fakNorm.includes(qNorm) ||
        judulNorm.includes(q) ||
        (item.kodeFakultas || '').toLowerCase().includes(q);

      const matchJenjang =
        selectedJenjang === 'semua' ||
        (item.jenjang || '').toLowerCase() === selectedJenjang.toLowerCase();

      const matchTahun =
        selectedTahun === 'semua' ||
        String(item.tahun || '') === selectedTahun;

      return matchSearch && matchJenjang && matchTahun;
    });
  }, [items, searchQuery, selectedJenjang, selectedTahun]);

  const groupedFaculties = useMemo(() => {
    const groups: Record<
      string,
      {
        kode: string;
        fakultas: string;
        website?: string;
        logoUrl?: string;
        laporanList: LaporanProdi[];
      }
    > = {};

    filteredItems.forEach((item) => {
      const normFakultas = normalizeFakultasName(item.fakultas || 'Fakultas Lainnya');
      if (!groups[normFakultas]) {
        const mappedLogo = FAKULTAS_LOGO_MAP[normFakultas] || FAKULTAS_LOGO_MAP[item.fakultas];
        const foundLogo =
          item.logoFakultasUrl && item.logoFakultasUrl !== '/logo-umk.png'
            ? item.logoFakultasUrl
            : mappedLogo || item.logoFakultasUrl || '/logo-umk.png';
        groups[normFakultas] = {
          kode: item.kodeFakultas || FAKULTAS_KODE_MAP[normFakultas] || 'UMK',
          fakultas: normFakultas,
          website: item.websiteFakultas || 'https://umkendari.ac.id/',
          logoUrl: foundLogo,
          laporanList: []
        };
      }
      groups[normFakultas].laporanList.push(item);
    });

    return Object.values(groups);
  }, [filteredItems]);

  const toggleFaculty = (fakultas: string) => {
    setExpandedFaculties((prev) => ({
      ...prev,
      [fakultas]: !prev[fakultas]
    }));
  };

  const toggleAll = (expand: boolean) => {
    const updated: Record<string, boolean> = {};
    groupedFaculties.forEach((g) => {
      updated[g.fakultas] = expand;
    });
    setExpandedFaculties(updated);
  };

  const totalFakultasCount = useMemo(
    () => new Set(items.map((i) => normalizeFakultasName(i.fakultas))).size,
    [items]
  );
  const totalProdiCount = useMemo(
    () => new Set(items.map((i) => `${normalizeFakultasName(i.fakultas)}::${i.prodi}`)).size,
    [items]
  );
  const totalLaporanCount = items.length;

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800 pb-24" id={`laporan-prodi-${mode}`}>
      {/* ── BREADCRUMB & QUICK ACTION STRIP ── */}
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
            <span className="text-slate-600 font-medium">Tracer Study</span>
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

        {/* Share bar */}
        <div className="pt-2 flex justify-center">
          <SocialShareBar title={`${cfg.breadcrumb} - CDC UM Kendari`} />
        </div>

        {/* Counter Stats */}
        <div className="pt-5 pb-2 flex items-center justify-center gap-8 sm:gap-16">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-black text-[#000066]">
              {totalFakultasCount}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Fakultas
            </div>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-black text-[#000066]">
              {totalProdiCount}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Program Studi
            </div>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-black text-[#10B981]">
              {totalLaporanCount}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mt-0.5">
              Dokumen Laporan
            </div>
          </div>
        </div>
      </div>

      {/* ── FILTER & SEARCH BAR ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari prodi, fakultas, atau judul..."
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
              <span className="text-slate-500 font-medium">Jenjang:</span>
              <select
                value={selectedJenjang}
                onChange={(e) => setSelectedJenjang(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#1E3A8A]"
              >
                <option value="semua">Semua Jenjang</option>
                <option value="S1">Sarjana (S1)</option>
                <option value="S2">Magister (S2)</option>
                <option value="D4">Sarjana Terapan (D4)</option>
                <option value="D3">Diploma Tiga (D3)</option>
                <option value="Profesi">Profesi</option>
              </select>
            </div>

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

            <div className="flex items-center gap-1.5 ml-auto md:ml-2">
              <button
                onClick={() => toggleAll(true)}
                className="px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-blue-50 rounded-lg transition cursor-pointer"
              >
                Buka Semua
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={() => toggleAll(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              >
                Tutup Semua
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── CARD GRID PER FAKULTAS ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {groupedFaculties.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs max-w-lg mx-auto space-y-4">
            <Building className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">
              {items.length === 0 ? cfg.emptyTitle : 'Tidak Ada Laporan Ditemukan'}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {items.length === 0
                ? cfg.emptyDesc
                : 'Coba sesuaikan kata kunci pencarian atau reset filter di atas.'}
            </p>
            {items.length > 0 ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedJenjang('semua');
                  setSelectedTahun('semua');
                }}
                className="px-4 py-2 bg-[#000066] text-white text-xs font-bold rounded-xl hover:bg-[#1E3A8A] transition cursor-pointer"
              >
                Reset Filter
              </button>
            ) : (
              <a
                href={cfg.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F26522] hover:bg-[#d95316] text-white text-xs font-bold rounded-xl transition"
              >
                <span>{cfg.portalLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {groupedFaculties.map((fac) => {
              const isExpanded = expandedFaculties[fac.fakultas] ?? true;
              const hasS2 = fac.laporanList.some((p) => p.jenjang === 'S2');

              return (
                <div
                  key={fac.fakultas}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Card Header — CDC Deep Navy Gradient */}
                  <div
                    onClick={() => toggleFaculty(fac.fakultas)}
                    className="bg-gradient-to-r from-[#000066] via-[#1E3A8A] to-[#1E3A8A] text-white px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between cursor-pointer select-none transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="w-9 h-7 rounded-md bg-white/20 text-white font-black text-xs flex items-center justify-center shrink-0 border border-white/20 tracking-wider">
                        {fac.kode}
                      </span>
                      <h2 className="font-bold text-sm sm:text-base text-white truncate tracking-tight">
                        {fac.fakultas}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-900/80 text-blue-100 font-bold text-xs border border-blue-300/30">
                        {fac.laporanList.length} Laporan
                      </span>
                      {hasS2 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#F26522] text-white font-extrabold text-[10px]">
                          S2
                        </span>
                      )}
                      <div className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center text-white/90 transition-colors">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  {isExpanded && (
                    <div className="flex flex-col">
                      <div className="bg-gradient-to-b from-slate-50/80 via-white to-slate-50/40 p-5 border-b border-slate-100 flex flex-col items-center justify-center text-center group">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-2.5 shadow-xs border border-slate-200/90 flex items-center justify-center hover:shadow-md hover:scale-105 transition-all duration-300">
                          <img
                            src={fac.logoUrl || '/logo-umk.png'}
                            alt={`Logo ${fac.fakultas}`}
                            className="max-h-full max-w-full object-contain filter drop-shadow-2xs"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/logo-umk.png';
                            }}
                          />
                        </div>
                        <div className="mt-2.5 text-center">
                          <span className="text-xs font-black text-[#000066] tracking-tight block">
                            {fac.fakultas}
                          </span>
                          <a
                            href={fac.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A8A] hover:text-[#F26522] mt-0.5 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Kunjungi Website Fakultas</span>
                          </a>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {fac.laporanList.map((lap) => (
                          <div
                            key={lap.id}
                            className="px-4 py-3 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 group"
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#F26522] transition-colors shrink-0 mt-0.5" />
                              <button
                                onClick={() => setSelectedDoc(lap)}
                                className="text-left min-w-0 focus:outline-none cursor-pointer"
                                title={`Lihat ${lap.judul}`}
                              >
                                <div className="font-semibold text-xs sm:text-sm text-slate-700 group-hover:text-[#000066] transition-colors truncate">
                                  {lap.prodi}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {lap.judul}
                                </div>
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`px-1.5 py-0.5 rounded font-black text-[10px] border ${
                                  lap.jenjang === 'S2'
                                    ? 'bg-amber-100 text-[#F26522] border-amber-300 font-extrabold'
                                    : lap.jenjang === 'D4'
                                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                                    : lap.jenjang === 'D3'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-blue-50 text-[#1E3A8A] border-blue-200'
                                }`}
                              >
                                {lap.jenjang}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[10px]">
                                {lap.tahun}
                              </span>
                              <button
                                onClick={() => setSelectedDoc(lap)}
                                className="p-1 rounded-md text-slate-400 hover:text-[#000066] hover:bg-blue-50 transition cursor-pointer"
                                title="Pratinjau & Unduh Laporan"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MODAL PRATINJAU DOKUMEN LAPORAN PRODI ── */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setSelectedDoc(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#000066] via-[#1E3A8A] to-[#1E3A8A] text-white p-5 sm:p-6 flex items-start justify-between">
              <div className="space-y-1 pr-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-white/20 text-white font-bold text-xs">
                    {selectedDoc.jenjang}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#F26522] text-white font-bold text-xs inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {selectedDoc.tahun}
                  </span>
                  <span className="text-blue-200 text-xs font-semibold">
                    {selectedDoc.fakultas}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {selectedDoc.prodi} — {selectedDoc.judul}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <div className="text-slate-400 font-medium">Program Studi</div>
                  <div className="font-extrabold text-sm text-[#000066] mt-0.5">
                    {selectedDoc.prodi}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 font-medium">Periode / Tahun</div>
                  <div className="font-bold text-sm text-slate-800 mt-0.5">
                    {selectedDoc.tahun}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 font-medium">Respon Rate / Capaian</div>
                  <div className="font-bold text-sm text-[#10B981] mt-0.5">
                    {selectedDoc.responRate || 'Tervalidasi CDC'}
                  </div>
                </div>
                {selectedDoc.ringkasan && (
                  <div className="col-span-2 sm:col-span-3 pt-2 border-t border-slate-200/80">
                    <div className="text-slate-400 font-medium">Ringkasan Laporan</div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                      {selectedDoc.ringkasan}
                    </p>
                  </div>
                )}
              </div>

              {selectedDoc.tipe === 'pdf' && selectedDoc.pdfUrl ? (
                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-900 h-[360px] sm:h-[440px] shadow-inner">
                  <iframe
                    src={`${selectedDoc.pdfUrl}#toolbar=1&navpanes=1&scrollbar=1`}
                    title={selectedDoc.judul}
                    className="w-full h-full border-none"
                  />
                </div>
              ) : selectedDoc.tipe === 'link' && selectedDoc.linkUrl ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
                  <FileText className="w-11 h-11 text-[#F26522] mx-auto" />
                  <h4 className="text-sm font-bold text-slate-800">
                    Dokumen Tautan Eksternal Resmi
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Laporan program studi ini tersimpan sebagai tautan dokumen eksternal resmi CDC UM Kendari.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-400">
                  File dokumen belum dilampirkan.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
              {selectedDoc.tipe === 'pdf' && selectedDoc.pdfUrl && (
                <a
                  href={selectedDoc.pdfUrl}
                  download={`${selectedDoc.prodi.replace(/\s+/g, '_')}_${selectedDoc.tahun}.pdf`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95316] text-white text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Unduh Dokumen PDF
                </a>
              )}
              {selectedDoc.tipe === 'link' && selectedDoc.linkUrl && (
                <a
                  href={selectedDoc.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95316] text-white text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  Buka Dokumen Laporan
                </a>
              )}
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-800 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
