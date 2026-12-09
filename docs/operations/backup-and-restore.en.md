# Encrypted SQLite backup and restore

**English** · [简体中文](backup-and-restore.md)

## Scope and targets

Milestone 6A provides consistent SQLite snapshots, chunked authenticated encryption, retention, and restore verification. Take backups daily and retain the latest seven daily and four weekly backups. The recovery point objective is 24 hours and the recovery time objective is four hours.

A copy on the database host is exposed to loss of that host or disk. Milestone 6B requires an off-host copy of the encrypted artifact and a successful restore from it before acceptance.

## Backup format

Use a read-only source connection with the SQLite Backup API. Check the snapshot with `quick_check` and foreign-key validation, then record its Alembic revision, per-table row counts, byte size, and SHA-256.

Encrypt the snapshot in chunks using AES-256-GCM, with a separate nonce and authentication tag for each chunk. Wrap the data key with an RSA public key of at least 3072 bits using OAEP-SHA256. Authenticate the envelope metadata with every chunk and record a separate payload SHA-256. Keep the private key outside the server, repository, SQLite, logs, and backup artifact.

The artifact extension is `.csbak`. The `inspect` command displays non-secret envelope metadata. Verify recoverability by restoring with the offline private key and validating the database.

## Generate a key offline

The owner runs this command in a controlled offline location.

```text
python tools/manage_backup.py keygen --private-key <offline-path> --public-key <temporary-public-key-path>
```

The tool refuses to overwrite existing keys. Copy the public key to the runtime host and remove unnecessary transfer copies. Keep at least two independent offline copies of the private key. The PEM has no passphrase in the current format, so use encrypted, access-controlled offline media.

## Create and retain backups

```text
python tools/manage_backup.py create --database <sqlite-path> --output <new-artifact-path> --public-key <public-key-path>
```

The scheduled job uses `scheduled` to write timestamped artifacts and apply seven daily and four weekly retention slots. The standalone `retention` command previews removals by default. With `--apply`, it removes only regular, non-symlink files named `cloud-study-YYYYMMDDTHHMMSSZ.csbak`.

Copy successful backups to off-host storage. Upload integration and live storage credentials are part of 6B.

## Restore exercise

1. Retrieve an encrypted artifact from off-host storage.
2. Choose a target path that does not yet exist in an isolated directory.
3. Use the offline key to restore:

```text
python tools/manage_backup.py restore --backup <artifact> --target-database <new-sqlite-path> --private-key <offline-private-key>
```

4. Verify the timestamp, policy version, Alembic revision, digest, and per-table counts reported by the tool.
5. Start an isolated application instance with the restored database and sample diagnostic, planning, learning, source, evidence, market research, and experiment records.
6. Stop that instance. Record the start and end times, artifact digest, operator, and result.
7. Wipe unneeded working copies of the key from the exercise. Retain the encrypted backup and the report without sensitive details.

The tool refuses to overwrite an existing target. Authentication failure, truncation, extra data, digest mismatch, foreign-key errors, and version or row-count mismatches all fail without leaving a target database.

## Restore failure and evidence

Preserve the original backup and database. Check artifact integrity, the matching private key, disk space, and permissions. Record the failure before trying the previous verified backup. If all candidates fail, stop activation and use the local read-only version.

On August 9, 2026, the 6A exercise migrated and backed up a synthetic database, restored it after removing the source, checked its digest and integrity, and ran the private preview preflight. The 6B exercise requires an off-host source. [6A exercise record (中文)](evidence/milestone-6a-backup-restore-2026-08-09.md)
