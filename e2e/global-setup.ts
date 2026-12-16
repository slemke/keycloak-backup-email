import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import KeycloakContainer from 'keycloak-testcontainer';

const root = path.resolve(__dirname, '..');
// "mvn verify" copies the built jar here, for docker-compose.yml and these tests
const providers = path.join(root, 'dev', 'providers');
// the same Keycloak version as the dev setup
const tag = readFileSync(path.join(root, 'docker-compose.yml'), 'utf8').match(/image:\s*\S+:(\S+)/)![1];

/** Starts a fresh Keycloak with the built extension and the realms in dev/realms, and stops it after the run. */
export default async function globalSetup() {
  if (!existsSync(path.join(providers, 'keycloak-backup-email.jar'))) {
    throw new Error(`no extension in ${providers}: run "mvn verify" first`);
  }
  const keycloak = await new KeycloakContainer({ tag })
    .withProviders(providers)
    .withRealmImport(path.join(root, 'dev', 'realms'))
    .start();
  process.env.KEYCLOAK_URL = `http://${keycloak.getHost()}:${keycloak.getFirstMappedPort()}`;
  return async () => {
    await keycloak.stop();
  };
}
