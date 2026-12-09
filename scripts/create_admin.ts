/**
 * Buat / reset akun ADMIN di database server.
 * Pakai: ADMIN_EMAIL=you@umkendari.ac.id ADMIN_PASSWORD='...' npx tsx scripts/create_admin.ts
 * Password TIDAK ditulis di file; minimal 8 karakter.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = process.env.ADMIN_NAME || 'Admin CDC';
if (!email || password.length < 8) {
  console.error('Set ADMIN_EMAIL dan ADMIN_PASSWORD (min 8 karakter).');
  process.exit(1);
}
const prisma = new PrismaClient();
const hash = await bcrypt.hash(password, 12);
const u = await prisma.user.upsert({
  where: { email },
  update: { password: hash, role: 'ADMIN', status: 'ACTIVE' as any },
  create: { name, email, password: hash, role: 'ADMIN', status: 'ACTIVE' as any }
});
console.log(`✅ Admin siap: ${u.email} (role=${u.role})`);
await prisma.$disconnect();
