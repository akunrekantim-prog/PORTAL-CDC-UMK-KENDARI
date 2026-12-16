import { test, expect } from '@playwright/test';
import type { Page, Route } from '@playwright/test';

/**
 * Admin Login — UI/UX & access-flow regression tests.
 *
 * Semua respons backend di-mock agar test stabil tanpa database:
 * fokusnya tampilan, validasi, state loading, pesan error, dan responsivitas.
 */

// Vite dev perlu kompilasi AdminDashboard (500KB+) saat cold start.
test.describe.configure({ timeout: 60_000 });

const LOGIN_PATH = '/admin/login';

const ADMIN_USER = {
  id: 'usr_admin',
  name: 'Operator CDC UM Kendari',
  email: 'admin@umkendari.ac.id',
  role: 'ADMIN',
  status: 'ACTIVE',
  createdAt: new Date('2026-01-01').toISOString(),
};

function json(body: unknown, status = 200) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  };
}

async function mockApi(
  page: Page,
  loginHandler: (route: Route) => Promise<unknown> | unknown
) {
  await page.route('**/api/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/api/login') {
      const response = await loginHandler(route);
      if (response) {
        return route.fulfill(response as Parameters<Route['fulfill']>[0]);
      }
      return;
    }
    return route.fulfill(json({ success: true, data: [] }));
  });
}

async function gotoAdminLogin(page: Page) {
  await page.goto(LOGIN_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#admin-login-root')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('#admin-login-form')).toBeVisible();
  // `npm test` menyalakan VITE_ENABLE_FAST_AUTH; bar pratinjau itu dev-only
  // dan tidak ada di produksi, jadi dibuang agar layout yang diuji sama.
  await page.evaluate(() => document.getElementById('aistudio-role-switcher')?.remove());
}

async function fillCredentials(page: Page, email = ADMIN_USER.email, password = 'Rahasia123!') {
  await page.locator('#admin-email').fill(email);
  await page.locator('#admin-password').fill(password);
}

test.describe('Admin Login', () => {
  test('form tampil dengan label, autocomplete, dan toggle kata sandi yang benar', async ({ page }) => {
    await mockApi(page, () => json({ success: false, message: 'Email atau password salah.' }, 401));
    await gotoAdminLogin(page);

    await expect(page.getByLabel('Email administrator')).toBeVisible();
    await expect(page.getByLabel('Kata sandi', { exact: true })).toBeVisible();
    await expect(page.locator('#admin-email')).toHaveAttribute('autocomplete', 'email');
    await expect(page.locator('#admin-password')).toHaveAttribute('autocomplete', 'current-password');
    await expect(page.locator('#admin-password')).toHaveAttribute('type', 'password');

    const toggle = page.getByRole('button', { name: 'Tampilkan kata sandi' });
    const box = await toggle.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

    await toggle.click();
    await expect(page.locator('#admin-password')).toHaveAttribute('type', 'text');
    await expect(
      page.getByRole('button', { name: 'Sembunyikan kata sandi' })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('validasi inline berbahasa Indonesia dan tidak memanggil backend saat kosong', async ({ page }) => {
    let loginCalls = 0;
    await mockApi(page, () => {
      loginCalls += 1;
      return json({ success: false, message: 'Email atau password salah.' }, 401);
    });
    await gotoAdminLogin(page);

    await page.locator('#admin-login-submit').click();

    await expect(page.locator('#admin-email-error')).toHaveText('Email administrator wajib diisi.');
    await expect(page.locator('#admin-password-error')).toHaveText('Kata sandi wajib diisi.');
    await expect(page.locator('#admin-email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#admin-password')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#admin-email')).toBeFocused();
    expect(loginCalls).toBe(0);

    // Error email hilang saat pengguna mulai mengetik.
    await page.locator('#admin-email').fill('bukan-email');
    await expect(page.locator('#admin-email-error')).toHaveCount(0);

    await page.locator('#admin-password').fill('apa-saja');
    await page.locator('#admin-login-submit').click();
    await expect(page.locator('#admin-email-error')).toContainText('Format email belum benar');
    expect(loginCalls).toBe(0);
  });

  test('kredensial salah menampilkan pesan membantu, fokus ke kata sandi, dan bisa dicoba lagi', async ({ page }) => {
    await mockApi(page, () => json({ success: false, message: 'Email atau password salah.' }, 401));
    await gotoAdminLogin(page);
    await fillCredentials(page, ADMIN_USER.email, 'kata-sandi-salah');
    await page.locator('#admin-login-submit').click();

    const alert = page.locator('#admin-login-error-alert');
    await expect(alert).toHaveAttribute('role', 'alert');
    await expect(alert).toContainText('Email atau kata sandi tidak cocok');
    await expect(page.locator('#admin-password')).toBeFocused();
    await expect(page.locator('#admin-login-submit')).toBeEnabled();
  });

  test('tombol menampilkan status loading dan input terkunci selama verifikasi', async ({ page }) => {
    await mockApi(page, async () => {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return json({ success: true, token: 'token-qa', expiresIn: 86400, user: ADMIN_USER });
    });
    await gotoAdminLogin(page);
    await fillCredentials(page);
    await page.locator('#admin-login-submit').click();

    const submit = page.locator('#admin-login-submit');
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveAttribute('aria-busy', 'true');
    await expect(submit).toContainText('Memverifikasi akses');
    await expect(submit.locator('.animate-spin')).toBeVisible();
    await expect(page.locator('#admin-login-form')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#admin-email')).toBeDisabled();
    await expect(page.locator('#admin-password')).toBeDisabled();

    await expect(page).toHaveURL(/\/admin\/ringkasan/, { timeout: 20000 });
    expect(await page.evaluate(() => localStorage.getItem('cdc_session_id'))).toBe(ADMIN_USER.id);
  });

  test('akun non-admin ditolak tanpa menampilkan saran aktivasi yang menyesatkan', async ({ page }) => {
    await mockApi(page, () =>
      json({
        success: true,
        token: 'token-qa',
        expiresIn: 86400,
        user: { ...ADMIN_USER, id: 'usr_mhs', role: 'MAHASISWA', email: 'mhs@umkendari.ac.id' },
      })
    );
    await gotoAdminLogin(page);
    await fillCredentials(page, 'mhs@umkendari.ac.id');
    await page.locator('#admin-login-submit').click();

    const alert = page.locator('#admin-login-error-alert');
    await expect(alert).toContainText('Akses ditolak');
    await expect(alert).toContainText('tidak memiliki hak akses');
    await expect(alert).not.toContainText('diaktifkan kembali');
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('rate limit dan gangguan server tampil dengan pesan yang spesifik', async ({ page }) => {
    await mockApi(page, () =>
      json({ success: false, message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' }, 429)
    );
    await gotoAdminLogin(page);
    await fillCredentials(page);
    await page.locator('#admin-login-submit').click();
    await expect(page.locator('#admin-login-error-alert')).toContainText('15 menit');
    await expect(page.locator('#admin-login-submit')).toBeEnabled();

    await page.unroute('**/api/**');
    await mockApi(page, () => json({ success: false, message: 'Internal server error' }, 500));
    await page.locator('#admin-login-submit').click();
    await expect(page.locator('#admin-login-error-alert')).toContainText('Server CDC sedang bermasalah');
  });

  test('layout desktop: panel brand tampil, tanpa overflow horizontal, target sentuh memadai', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockApi(page, () => json({ success: false, message: 'Email atau password salah.' }, 401));
    await gotoAdminLogin(page);

    await expect(page.locator('#admin-login-brand-panel')).toBeVisible();
    expect(
      await page.evaluate(() => {
        const root = document.getElementById('admin-login-root') as HTMLElement;
        return root.scrollWidth > root.clientWidth;
      })
    ).toBe(false);

    const backBox = await page.locator('#admin-login-back-home').boundingBox();
    expect(backBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    const submitBox = await page.locator('#admin-login-submit').boundingBox();
    expect(submitBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect((submitBox?.y ?? 0) + (submitBox?.height ?? 0)).toBeLessThanOrEqual(900);

    expect(
      await page.locator('#admin-email').evaluate((el) => getComputedStyle(el).fontSize)
    ).toBe('15px');
  });

  test('layout ponsel 360x640: satu kolom, tanpa overflow, input 16px, tombol utama terlihat', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await mockApi(page, () => json({ success: false, message: 'Email atau password salah.' }, 401));
    await gotoAdminLogin(page);

    await expect(page.locator('#admin-login-brand-panel')).toBeHidden();
    expect(
      await page.evaluate(() => {
        const root = document.getElementById('admin-login-root') as HTMLElement;
        return root.scrollWidth > root.clientWidth;
      })
    ).toBe(false);

    expect(
      await page.locator('#admin-email').evaluate((el) => getComputedStyle(el).fontSize)
    ).toBe('16px');

    const submitBox = await page.locator('#admin-login-submit').boundingBox();
    expect((submitBox?.y ?? 0) + (submitBox?.height ?? 0)).toBeLessThanOrEqual(640);
  });
});
