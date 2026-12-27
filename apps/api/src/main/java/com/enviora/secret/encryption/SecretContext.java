package com.enviora.secret.encryption;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

/** Where an encrypted value belongs. It can only be decrypted with exactly the same context. */
public record SecretContext(
    UUID organizationId,
    UUID projectId,
    UUID environmentId,
    UUID secretId,
    int versionNumber
) {

    /**
     * The additional authenticated data. Changing this format makes stored values unreadable.
     *
     * @param purpose keeps the value and its data key from being exchanged for each other
     */
    byte[] toAad(String purpose) {
        byte[] prefix = ("keykeep/v1/" + purpose + "\0").getBytes(StandardCharsets.UTF_8);
        ByteBuffer buffer = ByteBuffer.allocate(prefix.length + 4 * 2 * Long.BYTES + Integer.BYTES).put(prefix);

        for (UUID id : new UUID[] {organizationId, projectId, environmentId, secretId}) {
            buffer.putLong(id.getMostSignificantBits()).putLong(id.getLeastSignificantBits());
        }
        return buffer.putInt(versionNumber).array();
    }
}
