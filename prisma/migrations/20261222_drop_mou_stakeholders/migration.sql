-- Migration: Hapus fitur MOU Stakeholder
-- Tanggal: 2026-12-22
-- Tujuan: Menu "MOU Stakeholder" dihapus total dari frontend & backend,
--         tabel mou_stakeholders tidak lagi dipakai.

DROP TABLE IF EXISTS "mou_stakeholders";
