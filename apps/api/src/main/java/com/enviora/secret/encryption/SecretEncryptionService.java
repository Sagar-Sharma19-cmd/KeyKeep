package com.enviora.secret.encryption;

import com.enviora.secret.dto.SecretValue;
import com.enviora.secret.encryption.KeyProvider.WrappedKey;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;

/**
 * Envelope encryption: every value is encrypted with its own random data key (DEK), and the
 * {@link KeyProvider} encrypts that key. See docs/05-security/encryption.md.
 */
@Service
@RequiredArgsConstructor
public class SecretEncryptionService {

    static final String ALGORITHM = "AES-256-GCM";

    private final KeyProvider keyProvider;

    public EncryptedValue encrypt(SecretValue value, SecretContext context) {
        byte[] dek = AesGcm.randomKey();
        byte[] plaintext = value.text().getBytes(StandardCharsets.UTF_8);
        try {
            byte[] nonce = AesGcm.randomNonce();
            byte[] ciphertext = AesGcm.encrypt(dek, nonce, plaintext, context.toAad("value"));
            WrappedKey wrappedKey = keyProvider.wrap(dek, context.toAad("dek"));

            return new EncryptedValue(
                ciphertext, nonce, wrappedKey.encryptedKey(), wrappedKey.keyId(), ALGORITHM);
        } finally {
            Arrays.fill(dek, (byte) 0);
            Arrays.fill(plaintext, (byte) 0);
        }
    }

    /** Throws {@link EncryptionException} if anything was altered or belongs to another context. */
    public SecretValue decrypt(EncryptedValue encrypted, SecretContext context) {
        if (!ALGORITHM.equals(encrypted.algorithm())) {
            throw new EncryptionException("Unknown encryption algorithm");
        }

        byte[] dek = keyProvider.unwrap(
            new WrappedKey(encrypted.keyId(), encrypted.encryptedDek()), context.toAad("dek"));
        byte[] plaintext = null;
        try {
            plaintext = AesGcm.decrypt(dek, encrypted.nonce(), encrypted.ciphertext(), context.toAad("value"));
            return new SecretValue(new String(plaintext, StandardCharsets.UTF_8));
        } finally {
            Arrays.fill(dek, (byte) 0);
            if (plaintext != null) {
                Arrays.fill(plaintext, (byte) 0);
            }
        }
    }
}
