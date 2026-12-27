package com.enviora.notification;

import com.enviora.notification.service.MailpitEmailService;
import jakarta.mail.Multipart;
import jakarta.mail.Part;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(OutputCaptureExtension.class)
class MailpitEmailServiceTest {

    private static final String RAW_TOKEN = "raw-token-that-must-not-be-logged";

    private final JavaMailSender mailSender = mock(JavaMailSender.class);
    private final MailpitEmailService emailService = new MailpitEmailService(mailSender);

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(emailService, "frontendUrl", "http://localhost:3000");
        ReflectionTestUtils.setField(emailService, "expirationMinutes", 15);
        ReflectionTestUtils.setField(emailService, "mailFrom", "noreply@example.com");
        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
    }

    @Test
    @DisplayName("Email contains the verification link but the logs do not")
    void sendsLinkWithoutLoggingIt(CapturedOutput output) throws Exception {
        emailService.sendVerificationEmail("user@example.com", "User", RAW_TOKEN);

        ArgumentCaptor<MimeMessage> captor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(captor.capture());

        assertThat(textOf(captor.getValue())).contains("http://localhost:3000/verify-email?token=" + RAW_TOKEN);
        assertThat(output.getAll()).contains("dispatched").doesNotContain(RAW_TOKEN, "verify-email");
    }

    @Test
    @DisplayName("Delivery failure is logged without the token")
    void failureDoesNotLogToken(CapturedOutput output) {
        doThrow(new MailSendException("failed for " + RAW_TOKEN)).when(mailSender).send(any(MimeMessage.class));

        emailService.sendVerificationEmail("user@example.com", "User", RAW_TOKEN);

        assertThat(output.getAll()).contains("MailSendException").doesNotContain(RAW_TOKEN, "verify-email");
    }

    /** Collects the decoded text of a (possibly nested) multipart message. */
    private String textOf(Part part) throws Exception {
        if (!(part.getContent() instanceof Multipart multipart)) {
            return part.getContent().toString();
        }
        StringBuilder text = new StringBuilder();
        for (int i = 0; i < multipart.getCount(); i++) {
            text.append(textOf(multipart.getBodyPart(i)));
        }
        return text.toString();
    }
}
