import { expect, test } from '@playwright/test';
import { APPLICATION, logIn } from './login';

// Realm "backup-email-en": English, asks every user who has no backup email yet.
const REALM = 'backup-email-en';

test.use({ locale: 'en-US' });

test('asks a user without a backup email for one', async ({ page }) => {
  await logIn(page, REALM, 'anna');

  await expect(page.getByRole('heading', { name: 'Backup Email' })).toBeVisible();
  await expect(page.getByText('Please provide a backup e-mail.')).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('completes the login once the backup email is saved, and does not ask again', async ({ page }) => {
  await logIn(page, REALM, 'ben');
  await page.getByLabel('Email').fill('ben.backup@example.net');
  const afterSaving = page.waitForRequest((request) => request.url().startsWith(APPLICATION));
  await page.locator('#kc-form-buttons button[type=submit]').click();

  expect((await afterSaving).url()).toContain('code=');

  await page.context().clearCookies();
  const atNextLogin = page.waitForRequest((request) => request.url().startsWith(APPLICATION));
  await logIn(page, REALM, 'ben');

  expect((await atNextLogin).url()).toContain('code=');
});

test('refuses an empty backup email', async ({ page }) => {
  await logIn(page, REALM, 'carla');
  await page.locator('#kc-form-buttons button[type=submit]').click();

  await expect(page.locator('#input-error')).toHaveText('Please specify email.');
  await expect(page.getByRole('heading', { name: 'Backup Email' })).toBeVisible();
});

test('refuses an invalid backup email and keeps what the user entered', async ({ page }) => {
  await logIn(page, REALM, 'dave');
  await page.getByLabel('Email').fill('dave@');
  await page.locator('#kc-form-buttons button[type=submit]').click();

  await expect(page.locator('#input-error')).toHaveText('Invalid email address.');
  await expect(page.getByLabel('Email')).toHaveValue('dave@');
});

test('does not ask a user who already has a backup email', async ({ page }) => {
  const afterLogin = page.waitForRequest((request) => request.url().startsWith(APPLICATION));
  await logIn(page, REALM, 'erin');

  expect((await afterLogin).url()).toContain('code=');
});
