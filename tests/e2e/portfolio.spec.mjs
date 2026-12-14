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
  await expect(page.getByText('01 / MOBILE FIRST', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Designed for people.', { exact: true })).toHaveCount(0);
  await expect(page.locator('.innovation-float')).toHaveCSS('grid-row-start', '1');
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

test('lime-green accent stays readable on dark and light surfaces', async ({ page }) => {
  await page.goto('/');
  const heroHighlight = page.locator('.hero h1 .lime');
  const paper = page.locator('#work');
  const projectIcon = page.locator('#work .project-top svg').first();
  const careerHighlight = page.locator('#experience .career-date').first();
  const primary = page.locator('.hero .hero-primary');
  const theme = page.locator('#theme');
  const lime = 'rgb(199, 251, 117)';
  const fill = lime;
  const deepGreen = 'rgb(54, 85, 0)';

  await expect(theme).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(page.locator('.unlock-icon')).toHaveCSS('background-color', lime);
  await expect(heroHighlight).toHaveCSS('color', lime);
  await expect(careerHighlight).toHaveCSS('color', lime);
  await expect(paper).toHaveCSS('--highlight-text', '#365500');
  await expect(projectIcon).toHaveCSS('background-color', fill);
  await expect(primary).toHaveCSS('background-color', fill);
  await expect(primary).toHaveCSS('color', 'rgb(23, 32, 14)');

  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(245, 243, 238)');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 243, 238)');
  await expect(heroHighlight).toHaveCSS('color', deepGreen);
  await expect(careerHighlight).toHaveCSS('color', deepGreen);
  await expect(paper).toHaveCSS('--highlight-text', '#365500');
  await expect(projectIcon).toHaveCSS('background-color', fill);
  await expect(page.locator('.unlock-icon')).toHaveCSS('background-color', lime);
  await expect(primary).toHaveCSS('background-color', fill);

  // WCAG contrast ratio for normal text on the two solid page backgrounds.
  const contrast = (foreground, background) => {
    const luminance = rgb => rgb.match(/\d+/g).map(Number).map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  expect(contrast(lime, 'rgb(0, 0, 0)')).toBeGreaterThanOrEqual(4.5);
  expect(contrast(deepGreen, 'rgb(245, 243, 238)')).toBeGreaterThanOrEqual(4.5);
  expect(contrast('rgb(23, 32, 14)', fill)).toBeGreaterThanOrEqual(4.5);
  expect(contrast('rgb(23, 32, 14)', lime)).toBeGreaterThanOrEqual(4.5);
});

test('native text selection is lime green with readable dark text in both themes', async ({ page }) => {
  await page.goto('/');
  const heading = page.locator('.hero h1');
  const highlightedWord = heading.locator('.lime');
  const theme = page.locator('#theme');
  const selectionStyle = locator => locator.evaluate(element => {
    const { backgroundColor, color } = element.ownerDocument.defaultView.getComputedStyle(element, '::selection');
    return { backgroundColor, color };
  });
  const expected = { backgroundColor: 'rgb(199, 251, 117)', color: 'rgb(23, 32, 14)' };
  for (const light of [false, true]) {
    if (light) await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', String(light));
    expect(await selectionStyle(heading)).toEqual(expected);
    expect(await selectionStyle(highlightedWord)).toEqual(expected);
    // Select the actual hero heading as a user would, not a decorative overlay.
    const selected = await heading.evaluate(element => {
      const range = element.ownerDocument.createRange();
      range.selectNodeContents(element);
      const selection = element.ownerDocument.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return selection.toString();
    });
    expect(selected).toContain('Beautiful');
    await heading.evaluate(element => element.ownerDocument.getSelection().removeAllRanges());
  }
});

test('motion control is removed; decorative motion is finite and reduced motion is respected', async ({ page }, testInfo) => {
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const stage = page.locator('.innovation-stage');
  await expect(page.getByRole('button', { name: /^(pause|play) motion$/i })).toHaveCount(0);
  await expect(stage).toHaveClass(/motion-on/);
  await expect(stage.locator('.innovation-sweep')).toHaveCSS('animation-iteration-count', '1');
  await expect(stage.locator('.innovation-sweep')).toHaveCSS('animation-duration', '4s');
  await expect.poll(() => stage.evaluate(element =>
    element.getAnimations({ subtree: true }).every(animation =>
      animation.effect.getComputedTiming().endTime <= 5000
    )
  )).toBe(true);

  if (testInfo.project.name === 'desktop') {
    const canvas = page.locator('.constellation');
    await expect(canvas).toBeVisible();
    // After the pointer stops, the canvas must settle instead of twinkling indefinitely.
    const heading = page.locator('.hero h1');
    const initial = await canvas.evaluate(element => element.toDataURL());
    await heading.hover();
    await expect.poll(() => canvas.evaluate(element => element.toDataURL())).not.toBe(initial);
    await expect.poll(async () => {
      const first = await canvas.evaluate(element => element.toDataURL());
      await new Promise(resolve => setTimeout(resolve, 180));
      return first === await canvas.evaluate(element => element.toDataURL());
    }).toBe(true);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage).not.toHaveClass(/motion-on/);
  await expect(stage.locator('.innovation-sweep')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.constellation')).toBeHidden();
  await expect(stage.locator('#handset')).toBeVisible();
  expect(failures).toEqual([]);
});


test('full-size phone is freestanding and fits desktop and narrow mobile screens', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('.device-stage');
  const phone = page.locator('#handset');
  await expect(stage).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(stage).toHaveCSS('background-image', 'none');
  await expect(stage).toHaveCSS('border-top-width', '0px');
  await expect(stage.locator('.device-halo, .innovation-orbits')).toHaveCount(0);
  await expect(phone).toBeVisible();
  const size = await phone.boundingBox();
  expect(size.width).toBeGreaterThan(238);
  expect(size.height / size.width).toBeCloseTo(19.5 / 9, 1);
  await expect(phone.locator('.device-screen')).toBeVisible();
  await expect(page.locator('#unlock')).toBeVisible();
  await expect(stage.locator('.mindset, .device-note, .mindset-word')).toHaveCount(0);
  const visual = page.locator('.hero .visual');
  await expect(visual.getByText('03 / ENGINEERING MINDSET', { exact: true })).toHaveCount(0);
  await expect(visual.getByText('02 / FULL STACK', { exact: true })).toHaveCount(0);
  await expect(visual.getByText('Interactive device preview', { exact: true })).toHaveCount(0);
  await expect(visual.locator('.device-footer')).toHaveText('Switch to Android');
  await expect(visual.getByRole('button', { name: 'Switch to Android' })).toBeVisible();
  const stageSize = await stage.boundingBox();
  expect(stageSize.height - size.height).toBeLessThanOrEqual(20);

  await page.setViewportSize({ width: 1003, height: 840 });
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  const medium = await phone.boundingBox();
  expect(medium.width).toBeGreaterThan(238);
  expect(medium.y).toBeGreaterThanOrEqual(0);
  expect(medium.y + medium.height).toBeLessThanOrEqual(840);

  await page.setViewportSize({ width: 320, height: 568 });
  await phone.scrollIntoViewIfNeeded();
  const narrow = await phone.boundingBox();
  expect(narrow.width).toBeGreaterThan(238);
  expect(narrow.x).toBeGreaterThanOrEqual(0);
  expect(narrow.x + narrow.width).toBeLessThanOrEqual(320);
  expect(narrow.height / narrow.width).toBeCloseTo(19.5 / 9, 1);
  await page.locator('#unlock').click();
  await expect(page.locator('#phoneHome')).toBeVisible();
  await page.locator('#relock').click();
  await expect(page.locator('#wallpaper')).toBeVisible();
});
