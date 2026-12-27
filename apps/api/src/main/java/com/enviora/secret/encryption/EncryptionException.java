package com.enviora.secret.encryption;

/**
 * Encryption or decryption failed. Clients only see a generic 500 error. Messages and causes
 * must never contain keys or values.
 */
public class EncryptionException extends RuntimeException {

    public EncryptionException(String message) {
        super(message);
    }

    public EncryptionException(String message, Throwable cause) {
        super(message, cause);
    }
}
