package com.github.slemke.backupemail;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;
import org.keycloak.authentication.RequiredActionContext;
import org.keycloak.forms.login.LoginFormsProvider;
import org.keycloak.http.HttpRequest;
import org.keycloak.models.UserModel;
import org.keycloak.models.utils.FormMessage;
import org.mockito.ArgumentCaptor;

import jakarta.ws.rs.core.MultivaluedHashMap;
import jakarta.ws.rs.core.MultivaluedMap;
import jakarta.ws.rs.core.Response;

class BackupEmailRequiredActionTest {

    private final BackupEmailRequiredAction action = new BackupEmailRequiredAction();

    private final RequiredActionContext context = mock(RequiredActionContext.class);
    private final UserModel user = mock(UserModel.class);
    private final LoginFormsProvider form = mock(LoginFormsProvider.class, RETURNS_SELF);
    private final Response page = mock(Response.class);
    private final MultivaluedMap<String, String> formParameters = new MultivaluedHashMap<>();

    @BeforeEach
    void setUp() {
        when(context.getUser()).thenReturn(user);
        when(context.form()).thenReturn(form);
        when(form.createForm("backup_email.ftl")).thenReturn(page);
        HttpRequest request = mock(HttpRequest.class);
        when(request.getDecodedFormParameters()).thenReturn(formParameters);
        when(context.getHttpRequest()).thenReturn(request);
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = " ")
    void asksAUserWithoutABackupEmail(String backupEmail) {
        when(user.getFirstAttribute("backupEmail")).thenReturn(backupEmail);

        action.evaluateTriggers(context);

        verify(user).addRequiredAction(BackupEmailRequiredAction.PROVIDER_ID);
    }

    @Test
    void doesNotAskAUserWithABackupEmail() {
        when(user.getFirstAttribute("backupEmail")).thenReturn("backup@example.org");

        action.evaluateTriggers(context);

        verify(user, never()).addRequiredAction(anyString());
    }

    @Test
    void showsTheBackupEmailForm() {
        action.requiredActionChallenge(context);

        verify(context).challenge(page);
    }

    @Test
    void savesAValidBackupEmailAndCompletesTheAction() {
        formParameters.putSingle("email", "backup@example.org");

        action.processAction(context);

        verify(user).setSingleAttribute("backupEmail", "backup@example.org");
        verify(context).success();
        verify(context, never()).challenge(any());
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = "   ")
    void asksAgainWhenTheBackupEmailIsMissing(String email) {
        if (email != null) {
            formParameters.putSingle("email", email);
        }

        action.processAction(context);

        assertShownAgainWith("missingEmailMessage", email);
    }

    @ParameterizedTest
    @ValueSource(strings = { "backup", "backup@", "@example.org", "backup example@example.org" })
    void asksAgainWhenTheBackupEmailIsInvalid(String email) {
        formParameters.putSingle("email", email);

        action.processAction(context);

        assertShownAgainWith("invalidEmailMessage", email);
    }

    private void assertShownAgainWith(String messageKey, String email) {
        ArgumentCaptor<FormMessage> error = ArgumentCaptor.forClass(FormMessage.class);
        verify(form).addError(error.capture());
        assertThat(error.getValue().getField()).isEqualTo("email");
        assertThat(error.getValue().getMessage()).isEqualTo(messageKey);
        // the form keeps what the user entered
        verify(form).setAttribute("backupEmail", email);
        verify(context).challenge(page);
        verify(user, never()).setSingleAttribute(anyString(), anyString());
        verify(context, never()).success();
    }
}
