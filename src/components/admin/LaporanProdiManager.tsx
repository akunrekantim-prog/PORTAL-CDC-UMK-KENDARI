/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LaporanProdiManager — Admin Dashboard CDC UM Kendari
 * Mengelola Laporan Tracer Study Tiap Prodi & Laporan Survei Kepuasan
 * Pengguna Lulusan Tiap Prodi.
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BarChart3,
  ClipboardCheck,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Check,
  ExternalLink,
  Eye,
  Download
} from 'lucide-react';
import { JenisLaporanProdi, LaporanProdi } from '../../types';
import {
  getFromDB,
  saveToDB,
  deleteInDB,
  FAKULTAS_LIST,
  PRODI_MAP,
  FAKULTAS_KODE_MAP,
  FAKULTAS_LOGO_MAP
} from '../../data';

interface LaporanProdiManagerProps {
  fixedMode?: JenisLaporanProdi;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onReloadData?: () => void;
}

const MODE_META: Record<
  JenisLaporanProdi,
  {
    heading: string;
    subtitle: string;
    addLabel: string;
    judulPlaceholder: string;
    responPlaceholder: string;
  }
> = {
  tracer_study: {
    heading: 'Laporan Tracer Study Tiap Prodi',
    subtitle: 'Kelola dokumen laporan penelusuran alumni (Tracer Study) per Fakultas & Program Studi.',
    addLabel: 'Tambah Laporan Tracer Study',
    judulPlaceholder: 'misal: Laporan Tracer Study Prodi Teknik Sipil 2025',
    responPlaceholder: 'misal: 88% Responden (124/141 Alumni)'
  },
  survei_kepuasan: {
    heading: 'Laporan Survei Kepuasan Pengguna Lulusan Tiap Prodi',
    subtitle: 'Kelola dokumen laporan survei kepuasan stakeholder/pengguna lulusan per Fakultas & Program Studi.',
    addLabel: 'Tambah Laporan Survei Pengguna',
    judulPlaceholder: 'misal: Laporan Survei Kepuasan Pengguna Lulusan Manajemen 2025',
    responPlaceholder: 'misal: Indeks 3.86 / 4.00 (Sangat Baik)'
  }
};

export default function LaporanProdiManager({
  fixedMode,
  onNotify,
  onReloadData
}: LaporanProdiManagerProps) {
  const [items, setItems] = useState<LaporanProdi[]>([]);
  const [activeJenis, setActiveJenis] = useState<JenisLaporanProdi>(fixedMode || 'tracer_study');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFakultas, setFilterFakultas] = useState('semua');

  const [showModal, setShowModal] = useState(false);
  const [previewItem, setPreviewItem] = useState<LaporanProdi | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  // Form states
  const [jenisLaporan, setJenisLaporan] = useState<JenisLaporanProdi>(fixedMode || 'tracer_study');
  const [fakultas, setFakultas] = useState<string>(FAKULTAS_LIST[0] || 'Fakultas Teknik');
  const [kodeFakultas, setKodeFakultas] = useState<string>('FT');
  const [prodi, setProdi] = useState<string>('');
  const [jenjang, setJenjang] = useState<'S1' | 'S2' | 'D3' | 'D4' | 'Profesi'>('S1');
  const [tahun, setTahun] = useState<string>(String(new Date().getFullYear()));
  const [judul, setJudul] = useState<string>('');
  const [responRate, setResponRate] = useState<string>('');
  const [ringkasan, setRingkasan] = useState<string>('');
  const [tipe, setTipe] = useState<'pdf' | 'link'>('pdf');
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [websiteFakultas, setWebsiteFakultas] = useState<string>('');

  const reload = useCallback(() => {
    setItems(getFromDB<LaporanProdi>('laporan_prodi'));
  }, []);

  useEffect(() => {
    if (fixedMode) {
      setActiveJenis(fixedMode);
      setJenisLaporan(fixedMode);
    }
    reload();
  }, [fixedMode, reload]);

  useEffect(() => {
    const onUpdate = () => reload();
    const onSyncErr = (e: any) => {
      const detail = e?.detail;
      if (detail?.key === 'laporan_prodi') {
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

  const currentMode = fixedMode || activeJenis;
  const meta = MODE_META[currentMode];

  const tracerCount = useMemo(
    () => items.filter((i) => i.jenisLaporan === 'tracer_study').length,
    [items]
  );
  const surveiCount = useMemo(
    () => items.filter((i) => i.jenisLaporan === 'survei_kepuasan').length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      if (item.jenisLaporan !== currentMode) return false;
      if (filterFakultas !== 'semua' && item.fakultas !== filterFakultas) return false;
      if (!q) return true;
      return (
        (item.prodi || '').toLowerCase().includes(q) ||
        (item.fakultas || '').toLowerCase().includes(q) ||
        (item.judul || '').toLowerCase().includes(q) ||
        (item.tahun || '').toLowerCase().includes(q)
      );
    });
  }, [items, currentMode, filterFakultas, searchQuery]);

  const handleFakultasChange = (val: string) => {
    setFakultas(val);
    setKodeFakultas(FAKULTAS_KODE_MAP[val] || 'UMK');
  };

  const openModal = (item?: LaporanProdi) => {
    if (item) {
      setEditId(item.id);
      setJenisLaporan(fixedMode || item.jenisLaporan);
      setFakultas(item.fakultas);
      setKodeFakultas(item.kodeFakultas || FAKULTAS_KODE_MAP[item.fakultas] || 'UMK');
      setProdi(item.prodi);
      setJenjang(item.jenjang || 'S1');
      setTahun(String(item.tahun || new Date().getFullYear()));
      setJudul(item.judul);
      setResponRate(item.responRate || '');
      setRingkasan(item.ringkasan || '');
      setTipe(item.tipe || 'pdf');
      setPdfUrl(item.pdfUrl || '');
      setLinkUrl(item.linkUrl || '');
      setWebsiteFakultas(item.websiteFakultas || '');
    } else {
      const defFak = FAKULTAS_LIST[0] || 'Fakultas Teknik';
      setEditId(null);
      setJenisLaporan(currentMode);
      setFakultas(defFak);
      setKodeFakultas(FAKULTAS_KODE_MAP[defFak] || 'FT');
      setProdi('');
      setJenjang('S1');
      setTahun(String(new Date().getFullYear()));
      setJudul('');
      setResponRate('');
      setRingkasan('');
      setTipe('pdf');
      setPdfUrl('');
      setLinkUrl('');
      setWebsiteFakultas('');
    }
    setShowModal(true);
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      onNotify('error', 'File harus berformat PDF (.pdf)');
      return;
    }
    if (file.size > 1_000_000) {
      onNotify('info', 'File PDF > 1MB berisiko melebihi batas payload server. Disarankan kompres PDF atau gunakan Tautan Link URL.');
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPdfUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fakultas.trim() || !prodi.trim() || !judul.trim()) {
      onNotify('error', 'Fakultas, Program Studi, dan Judul Laporan wajib diisi.');
      return;
    }
    if (tipe === 'pdf' && !pdfUrl) {
      onNotify('error', 'Harap unggah file PDF laporan.');
      return;
    }
    if (tipe === 'link' && !linkUrl.trim()) {
      onNotify('error', 'Harap masukkan Tautan Link URL eksternal.');
      return;
    }

    const effectiveJenis = fixedMode || jenisLaporan;
    const currentList = getFromDB<LaporanProdi>('laporan_prodi');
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

    const newItem: LaporanProdi = {
      id: editId || generatedId,
      jenisLaporan: effectiveJenis,
      fakultas: fakultas.trim(),
      kodeFakultas: (kodeFakultas || FAKULTAS_KODE_MAP[fakultas] || 'UMK').toUpperCase(),
      prodi: prodi.trim(),
      jenjang,
      tahun: tahun.trim() || String(new Date().getFullYear()),
      judul: judul.trim(),
      responRate: responRate.trim() || undefined,
      ringkasan: ringkasan.trim() || undefined,
      tipe,
      pdfUrl: tipe === 'pdf' ? pdfUrl : undefined,
      linkUrl: tipe === 'link' ? linkUrl.trim() : undefined,
      websiteFakultas: websiteFakultas.trim() || undefined,
      logoFakultasUrl: FAKULTAS_LOGO_MAP[fakultas.trim()] || '/logo-umk.png',
      urutan: existing?.urutan ?? 0,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const updated = editId
      ? currentList.map((i) => (i.id === editId ? newItem : i))
      : [newItem, ...currentList];

    saveToDB<LaporanProdi>('laporan_prodi', updated);
    setItems(updated);
    if (!fixedMode) setActiveJenis(effectiveJenis);
    setShowModal(false);
    if (onReloadData) onReloadData();
    onNotify('success', editId ? 'Laporan Prodi berhasil diperbarui.' : 'Laporan Prodi baru berhasil disimpan.');
  };

  const handleDelete = (item: LaporanProdi) => {
    if (window.confirm(`Hapus laporan "${item.judul}" (${item.prodi})?`)) {
      deleteInDB('laporan_prodi', item.id);
      reload();
      if (onReloadData) onReloadData();
      onNotify('success', 'Laporan Prodi berhasil dihapus.');
    }
  };

  const prodiSuggestions = PRODI_MAP[fakultas] || [];

  return (
    <div className="space-y-6" id={`adm-laporan-prodi-${currentMode}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            {currentMode === 'tracer_study' ? (
              <BarChart3 className="w-6 h-6 text-[#1E3A8A]" />
            ) : (
              <ClipboardCheck className="w-6 h-6 text-[#1E3A8A]" />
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

      {/* Sub-Tabs Switcher (only shown if fixedMode is not set) */}
      {!fixedMode && (
        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
          <button
            onClick={() => setActiveJenis('tracer_study')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeJenis === 'tracer_study'
                ? 'bg-[#000066] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Laporan Tracer Study Prodi</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeJenis === 'tracer_study' ? 'bg-[#F26522] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {tracerCount}
            </span>
          </button>
          <button
            onClick={() => setActiveJenis('survei_kepuasan')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeJenis === 'survei_kepuasan'
                ? 'bg-[#000066] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Laporan Survei Pengguna Lulusan</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeJenis === 'survei_kepuasan' ? 'bg-[#F26522] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {surveiCount}
            </span>
          </button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari program studi, fakultas, judul laporan, atau tahun..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#1E3A8A]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <select
          value={filterFakultas}
          onChange={(e) => setFilterFakultas(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#1E3A8A]"
        >
          <option value="semua">Semua Fakultas</option>
          {FAKULTAS_LIST.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Fakultas</th>
                <th className="px-4 py-3">Program Studi</th>
                <th className="px-4 py-3">Judul Dokumen</th>
                <th className="px-4 py-3">Tahun</th>
                <th className="px-4 py-3">Tipe</th>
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
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#1E3A8A] font-bold text-[10px] border border-blue-200">
                          {item.kodeFakultas || 'UMK'}
                        </span>
                        <span className="truncate max-w-[180px]">{item.fakultas}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">
                      <div>{item.prodi}</div>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-600">
                        {item.jenjang}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 max-w-[260px] truncate">{item.judul}</div>
                      {item.responRate && (
                        <div className="text-[11px] text-emerald-600 font-semibold">{item.responRate}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-700">{item.tahun}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded font-extrabold text-[10px] uppercase ${
                          item.tipe === 'pdf'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {item.tipe}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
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
                          title="Edit Data"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                          title="Hapus Data"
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
                  <label className="font-bold text-slate-700">Jenis Laporan *</label>
                  <select
                    value={jenisLaporan}
                    onChange={(e) => setJenisLaporan(e.target.value as JenisLaporanProdi)}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="tracer_study">Laporan Tracer Study Tiap Prodi</option>
                    <option value="survei_kepuasan">Laporan Survei Kepuasan Pengguna Lulusan Tiap Prodi</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Fakultas *</label>
                  <select
                    value={fakultas}
                    onChange={(e) => handleFakultasChange(e.target.value)}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  >
                    {FAKULTAS_LIST.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Kode Fakultas *</label>
                  <input
                    type="text"
                    value={kodeFakultas}
                    onChange={(e) => setKodeFakultas(e.target.value.toUpperCase())}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Program Studi *</label>
                  <input
                    type="text"
                    list="laporan-prodi-suggestions"
                    value={prodi}
                    onChange={(e) => setProdi(e.target.value)}
                    placeholder="Pilih atau ketik nama prodi..."
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                    required
                  />
                  <datalist id="laporan-prodi-suggestions">
                    {prodiSuggestions.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Jenjang *</label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="D4">D4</option>
                    <option value="D3">D3</option>
                    <option value="Profesi">Profesi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Judul Dokumen Laporan *</label>
                  <input
                    type="text"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    placeholder={meta.judulPlaceholder}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                    required
                  />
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700">Respon Rate / Skor Capaian (Opsional)</label>
                  <input
                    type="text"
                    value={responRate}
                    onChange={(e) => setResponRate(e.target.value)}
                    placeholder={meta.responPlaceholder}
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Website Fakultas (Opsional)</label>
                  <input
                    type="url"
                    value={websiteFakultas}
                    onChange={(e) => setWebsiteFakultas(e.target.value)}
                    placeholder="https://..."
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Ringkasan Singkat (Opsional)</label>
                <textarea
                  rows={2}
                  value={ringkasan}
                  onChange={(e) => setRingkasan(e.target.value)}
                  placeholder="Ringkasan poin utama laporan..."
                  className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="font-bold text-slate-700 block">Sumber Dokumen *</label>
                <div className="flex items-center gap-6 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
                    <input
                      type="radio"
                      name={`lpTipe-${currentMode}`}
                      checked={tipe === 'pdf'}
                      onChange={() => setTipe('pdf')}
                    />
                    Upload File PDF
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
                    <input
                      type="radio"
                      name={`lpTipe-${currentMode}`}
                      checked={tipe === 'link'}
                      onChange={() => setTipe('link')}
                    />
                    Tautan Link URL Eksternal
                  </label>
                </div>
              </div>

              {tipe === 'pdf' ? (
                <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 space-y-2">
                  <label className="font-bold text-slate-700 block">Unggah File PDF (.pdf)</label>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handlePdfUpload}
                    className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#F26522] file:text-white hover:file:bg-[#d95316] cursor-pointer"
                  />
                  {pdfUrl && (
                    <div className="text-xs text-emerald-600 font-bold flex items-center gap-1.5 pt-1">
                      <Check className="w-4 h-4" /> File PDF siap disimpan.
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="font-bold text-slate-700">Tautan Link URL *</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full mt-1 px-3 py-2 border rounded-xl border-slate-300 focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              )}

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
                  Simpan Laporan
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
                  {previewItem.fakultas} • {previewItem.prodi} ({previewItem.jenjang})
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
              {previewItem.tipe === 'pdf' && previewItem.pdfUrl ? (
                <iframe
                  src={`${previewItem.pdfUrl}#toolbar=1`}
                  title={previewItem.judul}
                  className="w-full h-[420px] rounded-xl border border-slate-200"
                />
              ) : previewItem.tipe === 'link' && previewItem.linkUrl ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-3">
                  <p className="text-xs text-slate-600">{previewItem.linkUrl}</p>
                  <a
                    href={previewItem.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F26522] text-white text-xs font-bold"
                  >
                    <ExternalLink className="w-4 h-4" /> Buka Tautan
                  </a>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400">Dokumen belum tersedia.</div>
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              {previewItem.tipe === 'pdf' && previewItem.pdfUrl && (
                <a
                  href={previewItem.pdfUrl}
                  download={`${previewItem.prodi.replace(/\s+/g, '_')}_${previewItem.tahun}.pdf`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F26522] text-white text-xs font-bold"
                >
                  <Download className="w-4 h-4" /> Unduh PDF
                </a>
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
      )}
    </div>
  );
}
