-- Counter pengunjung website global (dimulai dari 1000)
CREATE TABLE IF NOT EXISTS "visitor_counters" (
    "id" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1000,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visitor_counters_pkey" PRIMARY KEY ("id")
);
