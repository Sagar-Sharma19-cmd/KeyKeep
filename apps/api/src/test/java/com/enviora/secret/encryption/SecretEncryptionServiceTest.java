package com.enviora.secret.encryption;

import com.enviora.secret.dto.SecretValue;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SecretEncryptionServiceTest {

    private static final SecretValue VALUE = new SecretValue("sk_live_plaintext");

    private final String kek = randomKek();
    private final SecretEncryptionService service = serviceWith(kek);
    private final SecretContext context = new SecretContext(
            UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(), 1);

    @ParameterizedTest
    @ValueSource(strings = {"x", "sk_live_plaintext", " spaces \n and\r\nlines\t", "पासवर्ड 🔑", "null \u0000 character"})
    @DisplayName("Decryption returns exactly the encrypted value")
    void roundTrip(String text) {
        EncryptedValue encrypted = service.encrypt(new SecretValue(text), context);

        assertThat(service.decrypt(encrypted, context).text()).isEqualTo(text);
    }

    @Test
    @DisplayName("The stored form has the documented sizes and does not contain the value")
    void storedForm() {
        EncryptedValue encrypted = service.encrypt(VALUE, context);

        assertThat(encrypted.nonce()).hasSize(12);
        assertThat(encrypted.ciphertext()).hasSize(VALUE.text().length() + 16);
        assertThat(encrypted.encryptedDek()).hasSize(12 + 32 + 16);
        assertThat(encrypted.algorithm()).isEqualTo("AES-256-GCM");
        assertThat(new String(encrypted.ciphertext(), StandardCharsets.ISO_8859_1)).doesNotContain(VALUE.text());
    }

    @Test
    @DisplayName("Every encryption uses a new nonce and a new data key")
    void uniqueNonces() {
        Set<String> nonces = new HashSet<>();
        Set<String> wrappingNonces = new HashSet<>();
        Set<String> dataKeys = new HashSet<>();
        LocalKeyProvider provider = new LocalKeyProvider(kek);

        for (int i = 0; i < 1000; i++) {
            EncryptedValue encrypted = service.encrypt(VALUE, context);
            nonces.add(hex(encrypted.nonce()));
            wrappingNonces.add(hex(Arrays.copyOf(encrypted.encryptedDek(), 12)));
            dataKeys.add(hex(provider.unwrap(
                    new KeyProvider.WrappedKey(encrypted.keyId(), encrypted.encryptedDek()), context.toAad("dek"))));
        }

        assertThat(nonces).hasSize(1000);
        assertThat(wrappingNonces).hasSize(1000);
        assertThat(dataKeys).hasSize(1000);
    }

    @Test
    @DisplayName("A different KEK is refused, also when the stored key id is forged")
    void wrongKek() {
        EncryptedValue encrypted = service.encrypt(VALUE, context);
        String otherKek = randomKek();
        SecretEncryptionService other = serviceWith(otherKek);
        String otherKeyId = new LocalKeyProvider(otherKek).wrap(new byte[32], new byte[0]).keyId();

        assertRejected(other, encrypted, context);
        assertRejected(other, new EncryptedValue(encrypted.ciphertext(), encrypted.nonce(),
                encrypted.encryptedDek(), otherKeyId, encrypted.algorithm()), context);
    }

    @Test
    @DisplayName("Changing any stored byte is detected")
    void tampering() {
        EncryptedValue e = service.encrypt(VALUE, context);

        for (int i = 0; i < e.ciphertext().length; i++) { // the last 16 bytes are the tag
            assertRejected(service, new EncryptedValue(
                    flip(e.ciphertext(), i), e.nonce(), e.encryptedDek(), e.keyId(), e.algorithm()), context);
        }
        for (int i = 0; i < e.nonce().length; i++) {
            assertRejected(service, new EncryptedValue(
                    e.ciphertext(), flip(e.nonce(), i), e.encryptedDek(), e.keyId(), e.algorithm()), context);
        }
        for (int i = 0; i < e.encryptedDek().length; i++) {
            assertRejected(service, new EncryptedValue(
                    e.ciphertext(), e.nonce(), flip(e.encryptedDek(), i), e.keyId(), e.algorithm()), context);
        }
        assertRejected(service, new EncryptedValue(
                e.ciphertext(), e.nonce(), e.encryptedDek(), e.keyId(), "AES-128-GCM"), context);
    }

    @Test
    @DisplayName("Nonces, keys and ciphertexts of the wrong length are refused")
    void wrongLengths() {
        EncryptedValue e = service.encrypt(VALUE, context);

        for (int length : new int[] {0, 11, 13, 16}) {
            assertRejected(service, new EncryptedValue(
                    e.ciphertext(), new byte[length], e.encryptedDek(), e.keyId(), e.algorithm()), context);
        }
        assertRejected(service, new EncryptedValue(
                new byte[15], e.nonce(), e.encryptedDek(), e.keyId(), e.algorithm()), context);
        assertRejected(service, new EncryptedValue(
                e.ciphertext(), e.nonce(), new byte[5], e.keyId(), e.algorithm()), context);
        for (int length : new int[] {0, 16, 24, 33}) {
            assertThatThrownBy(() -> AesGcm.encrypt(new byte[length], new byte[12], new byte[1], new byte[0]))
                    .isInstanceOf(EncryptionException.class);
        }
    }

    @Test
    @DisplayName("A value cannot be decrypted as another organization's, project's, environment's, secret's or version's")
    void contextMismatch() {
        EncryptedValue encrypted = service.encrypt(VALUE, context);
        UUID other = UUID.randomUUID();
        UUID organization = context.organizationId();
        UUID project = context.projectId();
        UUID environment = context.environmentId();
        UUID secret = context.secretId();

        for (SecretContext wrong : List.of(
                new SecretContext(other, project, environment, secret, 1),
                new SecretContext(organization, other, environment, secret, 1),
                new SecretContext(organization, project, other, secret, 1),
                new SecretContext(organization, project, environment, other, 1),
                new SecretContext(organization, project, environment, secret, 2),
                new SecretContext(project, organization, environment, secret, 1))) {
            assertRejected(service, encrypted, wrong);
        }
    }

    @Test
    @DisplayName("The ciphertext is bound to its context even if the data key was unwrapped correctly")
    void ciphertextIsBoundItself() {
        SecretContext otherContext = new SecretContext(context.organizationId(), context.projectId(),
                context.environmentId(), context.secretId(), 2);
        EncryptedValue encrypted = service.encrypt(VALUE, context);
        LocalKeyProvider provider = new LocalKeyProvider(kek);
        byte[] dek = provider.unwrap(
                new KeyProvider.WrappedKey(encrypted.keyId(), encrypted.encryptedDek()), context.toAad("dek"));
        KeyProvider.WrappedKey rewrapped = provider.wrap(dek, otherContext.toAad("dek"));

        assertRejected(service, new EncryptedValue(encrypted.ciphertext(), encrypted.nonce(),
                rewrapped.encryptedKey(), rewrapped.keyId(), encrypted.algorithm()), otherContext);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "",
            "not base64!",
            "dG9vIHNob3J0",
            "c2FtcGxlX21hc3Rlcl9lbmNyeXB0aW9uX2tleV8zMmJ5dGVzIQ==" // the former default, 37 bytes
    })
    @DisplayName("An invalid KEK stops startup with a message that does not quote it")
    void invalidKek(String invalid) {
        assertThatThrownBy(() -> new LocalKeyProvider(invalid))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("KEYKEEP_KEK")
                .hasNoCause()
                .satisfies(e -> {
                    if (!invalid.isEmpty()) {
                        assertThat(e.getMessage()).doesNotContain(invalid);
                    }
                });
    }

    private static void assertRejected(SecretEncryptionService service, EncryptedValue value, SecretContext context) {
        assertThatThrownBy(() -> service.decrypt(value, context))
                .isInstanceOf(EncryptionException.class)
                .hasMessageNotContaining(VALUE.text());
    }

    private static SecretEncryptionService serviceWith(String kek) {
        return new SecretEncryptionService(new LocalKeyProvider(kek));
    }

    private static String randomKek() {
        return Base64.getEncoder().encodeToString(AesGcm.randomKey());
    }

    private static byte[] flip(byte[] bytes, int index) {
        byte[] copy = bytes.clone();
        copy[index] ^= 1;
        return copy;
    }

    private static String hex(byte[] bytes) {
        return HexFormat.of().formatHex(bytes);
    }
}
