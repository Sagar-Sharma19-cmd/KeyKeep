package com.enviora.secret.encryption;

/** Everything needed to decrypt a value again, apart from the KEK. */
public record EncryptedValue(
    byte[] ciphertext,
    byte[] nonce,
    byte[] encryptedDek,
    String keyId,
    String algorithm
) {
}
