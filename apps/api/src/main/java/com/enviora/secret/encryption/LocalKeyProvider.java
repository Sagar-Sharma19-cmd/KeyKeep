package com.enviora.secret.encryption;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.Arrays;
import java.util.Base64;
import java.util.HexFormat;

/**
 * Keeps the KEK in this process, read from the KEYKEEP_KEK environment variable. It is meant for
 * development: anyone who can read the process environment can read the key.
 */
@Component
public class LocalKeyProvider implements KeyProvider {

    private final byte[] kek;
    private final String keyId;

    public LocalKeyProvider(@Value("${app.encryption.kek}") String encodedKek) {
        this.kek = decode(encodedKek);
        this.keyId = "local:" + fingerprint(kek);
    }

    /** The encrypted key is the nonce followed by the ciphertext and tag. */
    @Override
    public WrappedKey wrap(byte[] dataKey, byte[] context) {
        byte[] nonce = AesGcm.randomNonce();
        byte[] ciphertext = AesGcm.encrypt(kek, nonce, dataKey, context);

        return new WrappedKey(keyId, ByteBuffer.allocate(nonce.length + ciphertext.length)
            .put(nonce)
            .put(ciphertext)
            .array());
    }

    @Override
    public byte[] unwrap(WrappedKey wrappedKey, byte[] context) {
        if (!keyId.equals(wrappedKey.keyId())) {
            throw new EncryptionException(
                "This value needs key " + wrappedKey.keyId() + ", but KEYKEEP_KEK is key " + keyId);
        }

        byte[] encryptedKey = wrappedKey.encryptedKey();
        if (encryptedKey.length < AesGcm.NONCE_BYTES) {
            throw new EncryptionException("Encrypted data is too short");
        }
        return AesGcm.decrypt(
            kek,
            Arrays.copyOf(encryptedKey, AesGcm.NONCE_BYTES),
            Arrays.copyOfRange(encryptedKey, AesGcm.NONCE_BYTES, encryptedKey.length),
            context
        );
    }

    private static byte[] decode(String encodedKek) {
        byte[] key;
        try {
            key = Base64.getDecoder().decode(encodedKek.strip());
        } catch (IllegalArgumentException e) {
            // The cause is left out because it quotes a character of the key.
            throw new IllegalStateException("KEYKEEP_KEK must be Base64. Generate one with: openssl rand -base64 32");
        }
        if (key.length != AesGcm.KEY_BYTES) {
            throw new IllegalStateException(
                "KEYKEEP_KEK must be exactly 32 bytes, encoded as Base64. Generate one with: openssl rand -base64 32");
        }
        return key;
    }

    /** Tells keys apart without revealing anything about them. */
    private static String fingerprint(byte[] key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            byte[] digest = mac.doFinal("keykeep/kek-id".getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest, 0, 8);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("HMAC-SHA256 is not available", e);
        }
    }
}
