/* The whole A4 preview must fit the width of a phone screen (no cut-off right column). */
const { test, expect, devices } = require('@playwright/test');
test.use({ ...devices['Pixel 7'] });
test('paper preview fits a phone screen', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('pp.tutorial.v5', '1'));
  await page.goto('/');
  await page.waitForFunction(() => typeof state !== 'undefined' && window.PP_ALL_LOADED);
  await page.evaluate(() => { const b = BOOKS['9-computer']; state.chapters = b.alpCh.slice(); state.showUrdu = true; render(); });
  await page.locator('.tabbar button', { hasText: 'Paper' }).click();
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => { const st = document.getElementById('stage') || document.querySelector('.stage'), sh = document.querySelector('#paper') || document.querySelector('.sheet'); return { stage: st.clientWidth, page: Math.round(sh.getBoundingClientRect().width), overflow: st.scrollWidth - st.clientWidth }; });
  expect(m.page).toBeLessThanOrEqual(m.stage);
  expect(m.overflow).toBeLessThanOrEqual(1);
});
