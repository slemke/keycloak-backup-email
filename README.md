# Keycloak Backup Email Required Action

This extension adds a required action to force the user to setup 
a backup email. The email is stored as a user attribute and can 
be mapped with a user attribute token mapper into the user info 
endpoint or tokens.

**Features**

* require user to setup backup email
* support for english and german localization
* storing backup email as user attribute
* force an backup email update by assigning the required action to a user via the admin console

## Screenshots

### Backup Email Form
![backup email form](./screenshots/form.png)

### Backup Email Error (input missing)
![backup email form missing input](./screenshots/form-missing-email.png)

### Backup Email Error (input invalid)
![backup email form invalid email](./screenshots/form-invalid-email.png)

### User Attribute in Admin Console
![backup email admin console](./screenshots/admin-console.png) 

## Installation

* Download the latest release from the release page
* Move the jar to `/opt/keycloak/providers`
* Make sure it is loaded correctly by checking the provider info in the admin-console
* Enable the required action `Backup Email` for your realm

## Development

Requires Java 17+, Maven 3.9+ and Docker.

```sh
mvn verify                 # unit tests, coverage check, jar copied to dev/providers
docker compose up --wait   # Keycloak 26.8 with the extension and the realms in dev/realms
```

* Try the flow: http://localhost:8080/realms/backup-email-demo/account (`alice` / `alice`)
* Admin console (realm `master`): http://localhost:8080/admin (`admin` / `admin`)

`alice` has no backup email, so she sees the form at her first login. The
build copies the jar to `dev/providers`; after a rebuild,
`docker compose restart keycloak` loads it. Data is kept in a volume:
`docker compose down -v` resets everything. For local use only: the passwords
are fixed, and the port is bound to `127.0.0.1`.

Two more realms in `dev/realms` are used by the browser tests, with users for
each case (password `test`):

* `backup-email-en`: English. Users: `anna` … `dave` (no backup email),
  `erin` (has a backup email).
* `backup-email-de`: German. Users: `frieda`, `gustav` (no backup email).

The realms declare `backupEmail` in the user profile, so it shows up in the
admin console. Keep the image version in `docker-compose.yml` in line with
the Keycloak version in `pom.xml`.

### Unit tests

`mvn verify` runs the JUnit tests and fails if line or branch coverage drops
below 100%. The report is in `target/site/jacoco`.

### Browser tests

Playwright tests in `e2e/` log in to the `backup-email-en` and
`backup-email-de` realms and go through the form. Each run starts its own
Keycloak with [keycloak-testcontainer](https://github.com/slemke/keycloak-testcontainer)
(same Keycloak version, built jar and realms as above), so the dev Keycloak
and its data are not touched. Requires Node 26 (see `e2e/.nvmrc`) and Docker:

```sh
mvn verify
cd e2e && npm ci && npx playwright install chromium   # once
npm test
```

`npm run test:ui` opens Playwright's UI mode, to run single tests and watch
them step by step.

