import { Page } from '@playwright/test';

/**
 * Where Keycloak sends the user back to. No application runs there: the tests
 * wait for the browser's request to it and check its URL for a code or an error.
 */
export const APPLICATION = 'https://app.example.test/callback';

/** Starts a login of the test application "e2e-app" and submits the user's password ("test" for every user). */
export async function logIn(page: Page, realm: string, username: string) {
  const login = new URL(`${process.env.KEYCLOAK_URL}/realms/${realm}/protocol/openid-connect/auth`);
  login.search = new URLSearchParams({
    client_id: 'e2e-app',
    redirect_uri: APPLICATION,
    response_type: 'code',
    scope: 'openid',
  }).toString();
  await page.goto(login.toString());
  await page.locator('#username').fill(username);
  await page.locator('#password').fill('test');
  await page.locator('#kc-login').click();
}
