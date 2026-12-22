import { test, expect } from '@playwright/test';
import type { Page, Route } from '@playwright/test';

/**
 * E2E Tests — Panduan PKM (PDF & Word)
 * Menguji:
 *  1. Unggah dokumen Panduan PKM (PDF + Word .docx) di Dashboard Admin
 *  2. Tampil di menu PKM pada halaman publik (Desktop & Mobile)
 *  3. Unduh masing-masing format (PDF dan Word) dengan nama file yang benar
 *  4. Berbagi ke media sosial terutama WhatsApp (caption, format, deep link ?doc=)
 *  5. Layout responsif Desktop (1280x800) & Mobile (390x844) tanpa horizontal overflow
 */

test.describe.configure({ timeout: 45_000 });
test.use({ baseURL: 'http://127.0.0.1:3000' });

const ADMIN_USER = {
  id: 'usr_admin_pkm',
  name: 'Admin CDC UM Kendari',
  email: 'admin@umkendari.ac.id',
  role: 'ADMIN',
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
};

// Minimal valid PDF magic header (%PDF-1.4)
const FAKE_PDF_BUFFER = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'utf-8');
// Minimal valid DOCX magic header (ZIP PK\x03\x04)
const FAKE_DOCX_BUFFER = Buffer.concat([
  Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]),
  Buffer.from('Panduan PKM 2026 dummy OOXML content', 'utf-8'),
]);

function json(body: unknown, status = 200) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  };
}

function setupMockBackend(page: Page, store: { docs: any[]; uploads: Array<{ name: string; contentType: string; size: number }> }) {
  return page.route('**/api/**', async (route: Route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathname = url.pathname;

    if (pathname === '/api/login') {
      return route.fulfill(
        json({ success: true, token: 'jwt-mock-admin', expiresIn: 86400, user: ADMIN_USER })
      );
    }

    if (pathname === '/api/me') {
      return route.fulfill(json({ success: true, user: ADMIN_USER }));
    }

    if (pathname === '/api/upload-document' && req.method() === 'POST') {
      const filename = url.searchParams.get('filename') || 'dokumen';
      const body = req.postDataBuffer();
      const ct = req.headers()['content-type'] || 'application/octet-stream';
      store.uploads.push({ name: filename, contentType: ct, size: body?.length || 0 });
      const safeName = filename.replace(/[^\w.\- ()]/g, '_');
      return route.fulfill(
        json({
          success: true,
          url: `/uploads/dokumen/mock_${safeName}`,
          fileName: filename,
          ext: filename.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx',
        })
      );
    }

    if (pathname === '/api/sync/dokumen_hibah' && req.method() === 'POST') {
      const payload = JSON.parse(req.postData() || '{}');
      const idx = store.docs.findIndex((d) => d.id === payload.id);
      if (idx >= 0) store.docs[idx] = payload;
      else store.docs.unshift(payload);
      return route.fulfill(json({ success: true, result: payload }));
    }

    if (pathname === '/api/all-data' || pathname === '/api/public-data') {
      return route.fulfill(
        json({
          dokumen_hibah: store.docs,
          laporan_prodi: [],
          laporan_kinerja: [],
          berita: [],
          lowongan: [],
          pengumuman: [],
          konten_karir: [],
          hero_slides: [],
          anggota_tim: [],
          social_media: [],
          komentar_berita: [],
          galeri_items: [],
          kalender_kegiatan: [],
          mou_stakeholder: [],
          surat_keputusan: [],
          dokumen_akreditasi: [],
          campus_hirings: [],
          job_fair_events: [],
          konseling_configs: [],
          users: pathname === '/api/all-data' ? [ADMIN_USER] : [],
        })
      );
    }

    return route.fulfill(json({ success: true, data: [] }));
  });
}

function setupMockUploads(page: Page) {
  return page.route('**/uploads/dokumen/**', async (route: Route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.toLowerCase().endsWith('.pdf')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/pdf',
        headers: { 'X-Content-Type-Options': 'nosniff' },
        body: FAKE_PDF_BUFFER,
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      headers: { 'X-Content-Type-Options': 'nosniff' },
      body: FAKE_DOCX_BUFFER,
    });
  });
}

async function loginAsAdmin(page: Page) {
  await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#admin-login-form')).toBeVisible({ timeout: 30000 });
  await page.locator('#admin-email').fill(ADMIN_USER.email);
  await page.locator('#admin-password').fill('Rahasia123!');
  await page.locator('#admin-login-submit').click();
  await expect(page).toHaveURL(/\/admin\/ringkasan/, { timeout: 20000 });
  await page.evaluate(() => document.getElementById('aistudio-role-switcher')?.remove());
}

test.describe('Panduan PKM (PDF & Word) — Desktop & Mobile', () => {
  test('admin dapat mengunggah PDF & Word, tampil di publik, unduh keduanya, dan bagikan ke WhatsApp (Desktop)', async ({ page }) => {
    const store = { docs: [] as any[], uploads: [] as Array<{ name: string; contentType: string; size: number }> };
    await page.setViewportSize({ width: 1280, height: 800 });
    await setupMockBackend(page, store);
    await setupMockUploads(page);

    // Stub window.open untuk menangkap URL share WhatsApp & media sosial
    await page.addInitScript(() => {
      (window as any).__openedUrls = [] as string[];
      window.open = ((url?: string | URL) => {
        (window as any).__openedUrls.push(String(url || ''));
        return null;
      }) as any;
    });

    // 1. Login admin & buka menu Panduan PKM
    page.on('pageerror', (e) => console.log('[PAGEERROR]', e.message));
    console.log('STEP 1: loginAsAdmin');
    await loginAsAdmin(page);
    console.log('STEP 1b: goto /admin/panduan-pkm');
    await page.goto('/admin/panduan-pkm', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.getElementById('aistudio-role-switcher')?.remove());
    await expect(page.locator('#adm-hibah-panduan_pkm')).toBeVisible({ timeout: 15000 });
    console.log('STEP 2: open modal and upload');
    await page.getByTestId('btn-add-panduan_pkm').click();
    await page.locator('input[placeholder*="Panduan PKM Tahun 2026"]').fill('Panduan PKM Nasional 2026');
    await page.locator('input[placeholder*="Pedoman Umum PKM"]').fill('Pedoman Umum PKM');
    await page.locator('textarea[placeholder*="Deskripsi singkat"]').fill('Pedoman resmi penyusunan proposal PKM dalam format PDF dan Word.');

    await page.getByTestId('input-pdf-upload').setInputFiles({
      name: 'Panduan-PKM-2026.pdf',
      mimeType: 'application/pdf',
      buffer: FAKE_PDF_BUFFER,
    });
    await expect(page.getByText('Panduan-PKM-2026.pdf', { exact: true })).toBeVisible({ timeout: 10000 });

    await page.getByTestId('input-word-upload').setInputFiles({
      name: 'Panduan-PKM-2026.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: FAKE_DOCX_BUFFER,
    });
    await expect(page.getByText('Panduan-PKM-2026.docx', { exact: true })).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: 'Simpan Dokumen' }).click();

    // 3. Verifikasi tersimpan di tabel admin dengan badge PDF & Word
    console.log('STEP 3: verify table row');
    const tableRow = page.locator('#adm-hibah-panduan_pkm tbody tr', { hasText: 'Panduan PKM Nasional 2026' });
    await expect(tableRow).toBeVisible({ timeout: 10000 });
    await expect(tableRow.getByText('PDF', { exact: true })).toBeVisible();
    await expect(tableRow.getByText('Word', { exact: true })).toBeVisible();

    // Pastikan keduanya diunggah melalui /api/upload-document
    await expect.poll(() => store.uploads.length).toBe(2);
    expect(store.uploads.map((u) => u.name)).toEqual(['Panduan-PKM-2026.pdf', 'Panduan-PKM-2026.docx']);
    await expect.poll(() => store.docs.length).toBe(1);
    const savedDoc = store.docs[0];
    expect(savedDoc.pdfUrl).toContain('mock_Panduan-PKM-2026.pdf');
    expect(savedDoc.wordUrl).toContain('mock_Panduan-PKM-2026.docx');

    await page.screenshot({ path: 'test-results/panduan-pkm-admin-desktop.png', fullPage: true });

    // 4. Navigasi lewat menu publik Simbelmawa -> PKM -> Panduan PKM (PDF & Word)
    console.log('STEP 4: navigate public menu');
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.getElementById('aistudio-role-switcher')?.remove());
    const simbelmawaBtn = page.locator('nav[aria-label="Navigasi utama"] button', { hasText: 'Simbelmawa' }).first();
    await simbelmawaBtn.hover();
    const pkmBtn = page.locator('nav[aria-label="Navigasi utama"] [role="menuitem"]', { hasText: /^PKM$/ }).first();
    await pkmBtn.waitFor({ timeout: 10000 });
    await pkmBtn.hover();
    const panduanPkmBtn = page.locator('nav[aria-label="Navigasi utama"] [role="menuitem"]', { hasText: 'Panduan PKM (PDF & Word)' }).first();
    await panduanPkmBtn.waitFor({ timeout: 10000 });
    await panduanPkmBtn.click();

    await expect(page).toHaveURL(/\/simbelmawa\/panduan-pkm/, { timeout: 15000 });
    await expect(page.locator('#dokumen-hibah-panduan_pkm')).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('heading', { level: 2, name: 'Panduan PKM Nasional 2026' })).toBeVisible();

    // 5. Uji tombol Unduh PDF dan Unduh Word
    console.log('STEP 5: test downloads');
    const pdfBtn = page.getByTestId('btn-download-pdf');
    const wordBtn = page.getByTestId('btn-download-word');
    await expect(pdfBtn).toBeVisible();
    await expect(wordBtn).toBeVisible();
    await expect(pdfBtn).toHaveAttribute('download', 'Panduan-PKM-2026.pdf');
    await expect(wordBtn).toHaveAttribute('download', 'Panduan-PKM-2026.docx');

    const [pdfDownload] = await Promise.all([
      page.waitForEvent('download'),
      pdfBtn.click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toBe('Panduan-PKM-2026.pdf');

    const [wordDownload] = await Promise.all([
      page.waitForEvent('download'),
      wordBtn.click(),
    ]);
    expect(wordDownload.suggestedFilename()).toBe('Panduan-PKM-2026.docx');

    // 6. Uji tombol Bagikan ke WhatsApp & media sosial lain
    console.log('STEP 6: test share buttons');
    await page.getByTestId('btn-share-wa-viewer').click();
    const openedUrls: string[] = await page.evaluate(() => (window as any).__openedUrls);
    expect(openedUrls.length).toBeGreaterThanOrEqual(1);
    const waUrl = openedUrls[0];
    expect(waUrl).toContain('https://api.whatsapp.com/send?text=');
    const decodedText = decodeURIComponent(waUrl.split('text=')[1]);
    expect(decodedText).toContain('Panduan PKM Nasional 2026');
    expect(decodedText).toContain('Format Tersedia: PDF & Word');
    expect(decodedText).toContain(`?doc=${savedDoc.id}`);

    // Klik Facebook, Twitter, Telegram untuk pastikan tombol media sosial bekerja
    const shareCard = page.locator('#dokumen-hibah-panduan_pkm');
    await shareCard.getByRole('button', { name: 'Facebook' }).first().click();
    await shareCard.getByRole('button', { name: 'Twitter' }).first().click();
    await shareCard.getByRole('button', { name: 'Telegram' }).first().click();
    const allOpened: string[] = await page.evaluate(() => (window as any).__openedUrls);
    expect(allOpened.some((u) => u.includes('facebook.com/sharer'))).toBe(true);
    expect(allOpened.some((u) => u.includes('twitter.com/intent/tweet'))).toBe(true);
    expect(allOpened.some((u) => u.includes('t.me/share/url'))).toBe(true);

    // 7. Pastikan tidak ada horizontal overflow di desktop
    const hasDesktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasDesktopOverflow).toBe(false);

    await page.screenshot({ path: 'test-results/panduan-pkm-public-desktop.png', fullPage: true });
  });

  test('tampil responsif di mobile (390x844): menu drawer, unduh PDF & Word, dan bagikan WhatsApp', async ({ page }) => {
    const store = {
      docs: [
        {
          id: 'doc-pkm-second',
          jenisProgram: 'panduan_pkm',
          judul: 'Panduan PKM-RE Tahun 2026',
          skema: 'Panduan PKM-RE',
          tahun: '2026',
          ringkasan: 'Panduan khusus skema Riset Eksakta.',
          tipe: 'pdf',
          pdfUrl: '/uploads/dokumen/mock_PKM-RE-2026.pdf',
          pdfFileName: 'PKM-RE-2026.pdf',
          wordTipe: 'file',
          wordUrl: '/uploads/dokumen/mock_PKM-RE-2026.docx',
          wordFileName: 'PKM-RE-2026.docx',
          isFeatured: false,
          createdAt: '2026-12-22T00:00:00.000Z',
        },
        {
          id: 'doc-pkm-featured',
          jenisProgram: 'panduan_pkm',
          judul: 'Buku Panduan Umum PKM 2026',
          skema: 'Pedoman Umum PKM',
          tahun: '2026',
          ringkasan: 'Buku pedoman utama PKM.',
          tipe: 'pdf',
          pdfUrl: '/uploads/dokumen/mock_Panduan-Umum-2026.pdf',
          pdfFileName: 'Panduan-Umum-2026.pdf',
          wordTipe: 'file',
          wordUrl: '/uploads/dokumen/mock_Panduan-Umum-2026.docx',
          wordFileName: 'Panduan-Umum-2026.docx',
          isFeatured: true,
          createdAt: '2026-12-21T00:00:00.000Z',
        },
      ],
      uploads: [],
    };

    await page.setViewportSize({ width: 390, height: 844 });
    await setupMockBackend(page, store);
    await setupMockUploads(page);
    await page.addInitScript(() => {
      (window as any).__openedUrls = [] as string[];
      window.open = ((url?: string | URL) => {
        (window as any).__openedUrls.push(String(url || ''));
        return null;
      }) as any;
    });

    // 1. Buka halaman utama mobile & navigasi via drawer hamburger
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.getElementById('aistudio-role-switcher')?.remove());
    await page.getByRole('button', { name: 'Buka menu' }).click();
    const drawer = page.locator('#mobile-nav-drawer');
    await expect(drawer).toBeVisible();
    await drawer.getByRole('button', { name: 'Simbelmawa' }).click();
    // Pastikan mengetuk label PKM di mobile tidak melempar keluar
    await drawer.getByRole('button', { name: /^PKM$/ }).click();
    await drawer.getByRole('button', { name: 'Panduan PKM (PDF & Word)' }).click();

    await expect(page).toHaveURL(/\/simbelmawa\/panduan-pkm/, { timeout: 15000 });
    await expect(page.getByRole('heading', { level: 2, name: 'Buku Panduan Umum PKM 2026' })).toBeVisible();

    // 2. Pastikan deep link ?doc=doc-pkm-second langsung memilih dokumen yang diminta
    await page.goto('/simbelmawa/panduan-pkm?doc=doc-pkm-second', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.getElementById('aistudio-role-switcher')?.remove());
    await expect(page.getByRole('heading', { level: 2, name: 'Panduan PKM-RE Tahun 2026' })).toBeVisible({ timeout: 15000 });

    // 3. Cek tombol unduh & bagikan WA di mobile
    await expect(page.getByTestId('btn-download-pdf')).toBeVisible();
    await expect(page.getByTestId('btn-download-word')).toBeVisible();
    await expect(page.getByTestId('btn-share-wa-viewer')).toBeVisible();

    const [wordDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('btn-download-word').click(),
    ]);
    expect(wordDownload.suggestedFilename()).toBe('PKM-RE-2026.docx');

    await page.getByTestId('btn-share-wa-viewer').click();
    const openedUrls: string[] = await page.evaluate(() => (window as any).__openedUrls);
    expect(openedUrls[0]).toContain('https://api.whatsapp.com/send?text=');
    expect(decodeURIComponent(openedUrls[0].split('text=')[1])).toContain('?doc=doc-pkm-second');

    // 4. Pastikan tidak ada horizontal overflow di mobile 390px
    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasMobileOverflow).toBe(false);

    await page.screenshot({ path: 'test-results/panduan-pkm-public-mobile.png', fullPage: true });
  });
});
