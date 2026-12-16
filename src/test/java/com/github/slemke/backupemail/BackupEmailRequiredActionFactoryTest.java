package com.github.slemke.backupemail;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import org.junit.jupiter.api.Test;
import org.keycloak.Config;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;

class BackupEmailRequiredActionFactoryTest {

    private final BackupEmailRequiredActionFactory factory = new BackupEmailRequiredActionFactory();

    @Test
    void isRegisteredAsTheBackupEmailAction() {
        assertThat(factory.getId()).isEqualTo(BackupEmailRequiredAction.PROVIDER_ID);
    }

    @Test
    void isShownAsBackupEmailInTheAdminConsole() {
        assertThat(factory.getDisplayText()).isEqualTo("Backup Email");
    }

    @Test
    void createsTheBackupEmailAction() {
        assertThat(factory.create(mock(KeycloakSession.class))).isInstanceOf(BackupEmailRequiredAction.class);
    }

    @Test
    void needsNoSetupOrCleanup() {
        factory.init(mock(Config.Scope.class));
        factory.postInit(mock(KeycloakSessionFactory.class));
        factory.close();
        factory.create(mock(KeycloakSession.class)).close();
    }
}
