import { expect, test } from '@playwright/test';
import { APPLICATION, logIn } from './login';

// Realm "backup-email-de": German by default.
const REALM = 'backup-email-de';

test.use({ locale: 'de-DE' });

test('asks for the backup email in German', async ({ page }) => {
  await logIn(page, REALM, 'frieda');

  await expect(page.getByText('Bitte geben Sie eine Backup-E-Mail an.')).toBeVisible();
  await expect(page.getByLabel('E-Mail')).toBeVisible();
});

test('shows validation errors in German and completes the login once the backup email is valid', async ({ page }) => {
  await logIn(page, REALM, 'gustav');
  await page.getByLabel('E-Mail').fill('gustav');
  await page.locator('#kc-form-buttons button[type=submit]').click();

  await expect(page.locator('#input-error')).toHaveText('Ungültige E-Mail-Adresse.');

  await page.getByLabel('E-Mail').fill('gustav.backup@example.net');
  const afterSaving = page.waitForRequest((request) => request.url().startsWith(APPLICATION));
  await page.locator('#kc-form-buttons button[type=submit]').click();

  expect((await afterSaving).url()).toContain('code=');
});
