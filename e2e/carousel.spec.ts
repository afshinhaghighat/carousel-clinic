import { expect, test, type Page } from '@playwright/test';

/** Index of the active pagination dot. */
async function activeDot(page: Page) {
  return page.locator('.specimen .cc-dot').evaluateAll((els) => els.findIndex((e) => e.getAttribute('aria-current') === 'true'));
}

/** Index of the slide whose leading edge sits at the viewport's leading edge (or the last slide at the far end). */
async function visibleSlide(page: Page) {
  return page.locator('.specimen .cc-viewport').evaluate((vp) => {
    const rtl = getComputedStyle(vp).direction === 'rtl';
    const r = vp.getBoundingClientRect();
    const slides = [...vp.querySelectorAll<HTMLElement>('.cc-slide')];
    const max = vp.scrollWidth - vp.clientWidth;
    if (max > 1 && Math.abs(vp.scrollLeft) >= max - 1) {
      // At the end every slide from here on is fully visible; report the active one if it is among them.
      const active = slides.findIndex((s) => s.hasAttribute('data-active'));
      const b = slides[active].getBoundingClientRect();
      if (b.left >= r.left - 1 && b.right <= r.right + 1) return active;
    }
    let best = 0;
    let dist = Infinity;
    slides.forEach((s, i) => {
      const b = s.getBoundingClientRect();
      const d = Math.abs(rtl ? r.right - b.right : b.left - r.left);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  });
}

async function settled(page: Page) {
  // Wait until scroll position stops changing.
  await page.locator('.specimen .cc-viewport').evaluate(
    (vp) =>
      new Promise<void>((resolve) => {
        let last = vp.scrollLeft;
        let stable = 0;
        const tick = () => {
          stable = vp.scrollLeft === last ? stable + 1 : 0;
          last = vp.scrollLeft;
          if (stable > 8) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto('./#clinic');
  await expect(page.locator('.specimen .cc-root')).toBeVisible();
});

test('the showcase page renders every demo', async ({ page }) => {
  for (const name of ['Postcards', 'Prints', 'Gallery', 'Viewer', 'شهرها', 'Testimonials', 'Demo slides']) {
    await expect(page.getByRole('region', { name })).toBeVisible();
  }
});

test('keyboard users can move between slides and autoplay pauses', async ({ page }) => {
  await expect(page.getByTestId('state-autoplay')).toHaveText('running');
  await page.locator('.specimen .cc-viewport').focus();
  await expect(page.getByTestId('state-autoplay')).toHaveText('suspended');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await settled(page);
  expect(await activeDot(page)).toBe(2);
  expect(await visibleSlide(page)).toBe(2);
  await expect(page.getByTestId('state-autoplay')).toHaveText('stopped');
  await page.keyboard.press('End');
  await settled(page);
  expect(await activeDot(page)).toBe(5);
  await page.keyboard.press('Home');
  await settled(page);
  expect(await activeDot(page)).toBe(0);
  expect(await visibleSlide(page)).toBe(0);
});

test('the rotation control pauses and resumes autoplay', async ({ page }) => {
  const rotation = page.locator('.specimen').getByRole('button', { name: 'Stop automatic slide show' });
  await rotation.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.specimen').getByRole('button', { name: 'Start automatic slide show' })).toBeVisible();
  await expect(page.getByTestId('state-autoplay')).toHaveText('stopped');
});

test('manual swipes update pagination', async ({ page }) => {
  await page.locator('.specimen .cc-viewport').evaluate((vp) => {
    const w = (vp.querySelector('.cc-slide') as HTMLElement).getBoundingClientRect().width;
    vp.scrollTo({ left: w * 3 + 3 * parseFloat(getComputedStyle(vp).columnGap || '0'), behavior: 'smooth' });
  });
  await settled(page);
  await expect.poll(() => activeDot(page)).toBe(3);
  await expect(page.getByTestId('state-index')).toHaveText('3');
  expect(await visibleSlide(page)).toBe(3);
  await expect(page.getByTestId('event-log')).toContainText('· scroll');
  await expect(page.getByTestId('event-log')).toContainText('settle at 3');
});

for (const mode of ['Full width', 'Mixed widths'] as const) {
  test(`after resize the active indicator and visible slide agree (${mode})`, async ({ page }) => {
    await page.locator('#clinic').getByLabel(mode).check();
    await page.locator('#clinic').getByLabel('Enabled').uncheck();
    await page.locator('.specimen .cc-dot').nth(2).click();
    await settled(page);
    expect(await activeDot(page)).toBe(2);
    const size = page.viewportSize()!;
    for (const width of [Math.round(size.width * 0.6), Math.round(size.width * 0.85), size.width]) {
      await page.setViewportSize({ width, height: size.height });
      await settled(page);
      expect(await activeDot(page)).toBe(2);
      expect(await visibleSlide(page)).toBe(2);
    }
  });
}

test('RTL mirrors layout and navigation', async ({ page }) => {
  await page.locator('#clinic').getByLabel('RTL (Persian labels)').check();
  await page.locator('#clinic').getByLabel('Enabled').uncheck();
  const vp = page.locator('.specimen .cc-viewport');
  const first = await vp.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const s = el.querySelector('.cc-slide')!.getBoundingClientRect();
    return Math.round(r.right - s.right);
  });
  expect(first).toBe(0);
  await page.locator('.specimen').getByRole('button', { name: 'اسلاید بعدی' }).click();
  await settled(page);
  expect(await activeDot(page)).toBe(1);
  expect(await visibleSlide(page)).toBe(1);
  await vp.focus();
  await page.keyboard.press('ArrowLeft');
  await settled(page);
  expect(await activeDot(page)).toBe(2);
  expect(await visibleSlide(page)).toBe(2);
});

test('reduced motion keeps autoplay off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.specimen').getByRole('button', { name: 'Start automatic slide show' })).toBeVisible();
  await expect(page.getByTestId('state-autoplay')).toHaveText('stopped');
});

test('off-screen slides are inert', async ({ page }) => {
  await page.locator('#clinic').getByLabel('Enabled').uncheck();
  const slides = page.locator('.specimen .cc-slide');
  await expect(slides.nth(1)).toHaveAttribute('inert', '');
  await expect(slides.nth(0)).not.toHaveAttribute('inert', '');
  await page.locator('.specimen').getByRole('button', { name: 'Next slide' }).click();
  await settled(page);
  await expect(slides.nth(1)).not.toHaveAttribute('inert', '');
  await expect(slides.nth(1).getByRole('button', { name: /Clicked/ })).toBeVisible();
});
