# Device sign-in and simulator setup

In Settings → Feeders → Add, enter the device name and its private password, then tap **Connect device**. The dashboard opens for that feeder. Repeat to add another feeder or phone. Names ignore case. Passwords are case-sensitive. You can edit the shared display name and location later without changing the login.

## Rollout

Coordinate the database migration `20261214000000_device_login.sql`, updated `app-api` and `device-api` functions (including the shared verifier), simulator provisioning and mobile release. Existing phone memberships remain active. Old app versions cannot add feeders after this change. Outstanding challenges are discarded. Back up the database before rollout. Restoring QR support would require a coordinated backend and client rollback.

Run these commands at the repository root with Node 24. Use the configured development project only. Set SUPABASE_URL and the server-only SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY in a private operator terminal. Keep server keys out of the mobile app and the simulator runtime.

For **already provisioned simulators**, run the following once. No machine credentials change.

```powershell
node supabase/scripts/provision-d2-devices.mjs logins
```

For a **new simulator installation**, use `provision` instead. Use `resume` with the original private files after an interrupted provisioning run. Both commands also set up the logins. Never initialize a second set of machine keys for an existing simulator.

| Device name | Local private login file |
| --- | --- |
| AquaFeed-001 | .device-secrets/AquaFeed-001.json |
| AquaFeed-002 | .device-secrets/AquaFeed-002.json |

Each file holds one generated password. Keep the files private and backed up outside temporary worktrees. A file alone does not establish that the server accepted the login. Confirm the command succeeded. Repeating `logins` with the same files preserves existing passwords. If a conflict occurs, restore the original files or deliberately rotate the affected login.

## Run both simulators

Use separate terminals with SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY and the original machine credential files in .device-secrets. The phone password is never used for sync. If the credentials are in another checkout, pass the appropriate original path with `--credential-file`. Continue to use the existing SQLite journal for each feeder.

```powershell
python supabase/scripts/art31_simulator.py --device-name AquaFeed-001
python supabase/scripts/art31_simulator.py --device-name AquaFeed-002
```

Confirm a wrong password fails, then sign in to each feeder. Switch feeders, restart the app and confirm the selected feeder persists. Disconnect one phone and check that the other retains access.

## Recovery

```powershell
node supabase/scripts/provision-d2-devices.mjs rotate AquaFeed-001
node supabase/scripts/provision-d2-devices.mjs revoke <device-uuid> <installation-uuid>
```

Rotation replaces only the selected password. Retry an interrupted rotation with the same pending file. A phone that already has access stays connected. For a lost phone, rotate the password and revoke its membership. Anyone who still knows a valid password can reconnect. The service allows ten attempts per ten minutes per installation and per case-normalized login name.

For physical devices, a trusted operator assigns a unique login after provisioning the machine credential. Generate 18 random bytes encoded as base64url, derive the verifier with `loginVerifier(name, password)` from `supabase/functions/_shared/login-verifier.mjs`, and call service-only `set_device_login` with the device UUID, name, verifier hex and rotation flag. Names use 3–40 ASCII letters, digits, underscores or hyphens and start with a letter or digit. Never send machine credentials to a phone or put passwords in logs.
