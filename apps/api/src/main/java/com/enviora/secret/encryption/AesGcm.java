package com.enviora.secret.encryption;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;

/** AES-256-GCM from the JDK, with the only key, nonce and tag sizes KeyKeep uses. */
final class AesGcm {

    static final int KEY_BYTES = 32;
    static final int NONCE_BYTES = 12;
    static final int TAG_BYTES = 16;

    private static final SecureRandom RANDOM = new SecureRandom();

    private AesGcm() {
    }

    static byte[] randomKey() {
        return randomBytes(KEY_BYTES);
    }

    static byte[] randomNonce() {
        return randomBytes(NONCE_BYTES);
    }

    /** Returns the ciphertext followed by the authentication tag. */
    static byte[] encrypt(byte[] key, byte[] nonce, byte[] plaintext, byte[] aad) {
        return run(Cipher.ENCRYPT_MODE, key, nonce, plaintext, aad);
    }

    /** Returns the plaintext only if the tag is valid. Otherwise it throws and returns nothing. */
    static byte[] decrypt(byte[] key, byte[] nonce, byte[] ciphertext, byte[] aad) {
        if (ciphertext.length < TAG_BYTES) {
            throw new EncryptionException("Encrypted data is too short");
        }
        return run(Cipher.DECRYPT_MODE, key, nonce, ciphertext, aad);
    }

    private static byte[] run(int mode, byte[] key, byte[] nonce, byte[] input, byte[] aad) {
        if (key.length != KEY_BYTES) {
            throw new EncryptionException("Encryption keys must be 256 bits long");
        }
        if (nonce.length != NONCE_BYTES) {
            throw new EncryptionException("Nonces must be 96 bits long");
        }

        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(mode, new SecretKeySpec(key, "AES"), new GCMParameterSpec(TAG_BYTES * 8, nonce));
            cipher.updateAAD(aad);
            return cipher.doFinal(input);
        } catch (GeneralSecurityException e) {
            throw new EncryptionException(
                mode == Cipher.ENCRYPT_MODE ? "Encryption failed" : "Decryption failed", e);
        }
    }

    private static byte[] randomBytes(int length) {
        byte[] bytes = new byte[length];
        RANDOM.nextBytes(bytes);
        return bytes;
    }
}
