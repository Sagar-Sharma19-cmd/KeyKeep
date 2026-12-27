# Secret Encryption and Key Management

> **Status**: Implemented, with a local key provider. There is no cloud key service (AWS KMS, Azure Key Vault) integration yet.

## Envelope Encryption

Every version of a secret is encrypted separately, using the JDK's `javax.crypto`:

1. Generate a random 256-bit data key (DEK) and a random 96-bit nonce.
2. Encrypt the value with AES-256-GCM and a 128-bit authentication tag.
3. Encrypt the DEK with the key encryption key (KEK), also with AES-256-GCM and its own random nonce.
4. Overwrite the DEK and the plaintext bytes in memory.

| Column of `secret_versions` | Content |
|---|---|
| `ciphertext` | Encrypted value followed by the 16-byte tag |
| `nonce` | 12-byte nonce of the value |
| `encrypted_dek` | Local provider: 12-byte nonce, encrypted DEK, 16-byte tag (60 bytes) |
| `key_id` | The KEK that was used |
| `algorithm` | `AES-256-GCM` |

A failed check of any kind throws `EncryptionException`. The client gets a generic `500`, and no part of the value is returned.

## Binding to a Location

Both encryptions authenticate the same location as additional data (AAD): organization, project, environment, secret and version number, plus whether the data is a value or a DEK. Encrypted data copied to any other row therefore cannot be decrypted. `SecretContext` defines the format. Changing it makes all stored values unreadable.

## The Local KEK

The API reads the KEK from the `KEYKEEP_KEK` environment variable: exactly 32 random bytes in Base64. There is no default, and the API does not start if the key is missing or invalid.

```bash
openssl rand -base64 32
```

Put the result in `.env`, which must not be committed.

- **Back the key up, apart from the database.** Without it, no stored value can ever be read again.
- **Do not replace it.** There is no key rotation yet. Values encrypted with another key cannot be revealed or restored. The API detects this through `key_id`, a fingerprint that does not reveal the key.
- Use a different key for every deployment.

The local provider keeps the KEK in the API's memory. Anyone who can read the process environment can read the key, so it is meant for development.

## Using a Key Service Later

Implement `KeyProvider`, whose two methods encrypt and decrypt a DEK, and replace `LocalKeyProvider` with it. The KEK then never enters the API. `key_id` already has room for a key's full resource name. Existing versions would first have to be encrypted again under the new KEK.

## Secret Lifecycle

- **Create** stores version 1.
- **Change** adds a version. Versions are never overwritten: the entity is read-only, the repository has no update or delete, and a PostgreSQL trigger rejects both.
- **Restore version 1** while version 3 is current decrypts version 1 and encrypts it again as version 4.
- **Simultaneous changes**: the caller sends the version they believe is current. The secret's row is locked, so one request succeeds and the others get `409`.
- **Archive** blocks revealing and changing until the secret is restored. Archiving the project does the same for all of its secrets. Nothing is deleted, and archived secrets keep their name.
