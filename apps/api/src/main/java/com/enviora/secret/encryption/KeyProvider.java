package com.enviora.secret.encryption;

/**
 * Protects data keys (DEKs) with a key encryption key (KEK). The KEK never leaves the
 * provider, so a cloud key service can implement this interface without other changes.
 */
public interface KeyProvider {

    /** @param context authenticated but not encrypted; {@link #unwrap} needs exactly the same bytes */
    WrappedKey wrap(byte[] dataKey, byte[] context);

    /** Throws {@link EncryptionException} if the KEK, the context or the wrapped key does not match. */
    byte[] unwrap(WrappedKey wrappedKey, byte[] context);

    /** @param keyId identifies the KEK, so that an older one can still be found after a rotation */
    record WrappedKey(String keyId, byte[] encryptedKey) {
    }
}
