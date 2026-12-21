-- Deadline lowongan menjadi opsional (boleh kosong / tanpa batas waktu)
ALTER TABLE "lowongans" ALTER COLUMN "deadline" DROP NOT NULL;
