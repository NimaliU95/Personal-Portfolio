import { test, expect } from '@playwright/test';

test('built portfolio serves content, assets and the legacy redirect', async ({ page, request }) => {
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith('http://127.0.0.1:4173/') && response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
  await expect(page).toHaveTitle(/Nimali Udeshika/);
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('#handset')).toBeVisible();
  const redirect = await request.get('/index.html', { maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe('/');
  const resume = await request.get('/resume.pdf');
  expect(resume.ok()).toBe(true);
  expect(resume.headers()['content-type']).toContain('application/pdf');
  await expect(page.locator('#certificate-gallery .certificate-card').first()).toBeVisible();
  await expect(page.locator('#publication-list .publication-row').first()).toBeVisible();
  expect(failures).toEqual([]);
});

test('theme persists and phone unlock, OS toggle and relock work', async ({ page }) => {
  await page.goto('/');
  const theme = page.locator('#theme');
  const before = await theme.getAttribute('aria-pressed');
  await theme.click();
  const after = before === 'true' ? 'false' : 'true';
  await expect(theme).toHaveAttribute('aria-pressed', after);
  await page.reload();
  await expect(theme).toHaveAttribute('aria-pressed', after);
  await page.locator('#unlock').click();
  await expect(page.locator('#phoneHome')).toBeVisible();
  await expect(page.locator('#wallpaper')).toBeHidden();
  await page.locator('#relock').click();
  await expect(page.locator('#wallpaper')).toBeVisible();
  await page.locator('#os').click();
  await expect(page.locator('#os')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#handset')).toHaveClass(/android/);
});

test('certificate preview, verification and publication actions remain usable', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('#certificate-gallery .certificate-card').first();
  await first.locator('button').click();
  const dialog = page.getByRole('dialog', { name: 'Certificate preview' });
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.locator('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await dialog.getByRole('button', { name: 'Close preview' }).click();
  await expect(dialog).toBeHidden();
  await expect(first.locator('a')).toHaveAttribute('href', /^https:\/\//);
  await expect(first.locator('a')).toHaveAttribute('rel', /noopener/);
  await expect(page.locator('#publication-list a').first()).toHaveAttribute('href', /^https:\/\/medium\.com\//);
});
