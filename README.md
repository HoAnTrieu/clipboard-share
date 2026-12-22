# MyClipboard

[Docker Hub](https://hub.docker.com/r/hoantrieu/clipboard-share) · [Releases](https://github.com/HoAnTrieu/clipboard-share/releases) · [Upgrade from 1.x](#upgrade-from-1x) · [MIT license](LICENSE)

Paste a note on your laptop, then open it on your phone. MyClipboard is a self-hosted clipboard for a household or small trusted group. It runs in a browser, stores your clips on your own server and updates connected devices without a page refresh.

![MyClipboard on desktop with a pinned meetup note, a packing list and three private rooms](screenshot.png)

## Start with Docker

For a **new installation**, run the following on a Linux x86-64 Docker host. The named volume keeps your data when the container is replaced. Already running MyClipboard? [Read the upgrade notes first](#upgrade-from-1x).

```sh
docker run -d --name myclipboard --restart unless-stopped \
  --init --read-only --cap-drop ALL --security-opt no-new-privileges \
  --pids-limit 100 --tmpfs /tmp:rw,noexec,nosuid,size=16m,mode=1777 \
  -p 127.0.0.1:3000:3000 -v myclipboard-data:/app/data \
  hoantrieu/clipboard-share:2.1.1
docker logs myclipboard
```

1. Open [localhost:3000](http://localhost:3000). Sign in as `admin` with the password printed under `DEFAULT ADMIN ACCOUNT CREATED` on first start. Keep the logs private. To supply your own initial password, pass a protected `--env-file` containing `DEFAULT_ADMIN_PASSWORD` **before the first start**.
2. Open **⚙ → Add user** to give each person a separate login.
3. Paste text or an image, drag in a file, or choose **Attach file**. Press **Ctrl+Enter** or **⌘+Enter** to send text.

The `latest` tag follows the newest published image. Pin `2.1.1` for repeatable deployments. For a source build, clone this repository and run `docker compose up -d --build` with a writable `./data` directory owned by UID 1000.

## What's new in 2.1.1

- Incoming clips preserve the editor and media player on unchanged items. Room locks, deletions and shared Clipboard clears update across connected devices.
- Drafts stay in this browser, separated by account and room. Copy any unsent drafts before upgrading: older drafts have no account ID and will no longer appear automatically.
- Private links return to the requested clip after unlocking. The installed web app can reopen its public interface offline and retry sign-in when connectivity returns. Clips and files still require the server.
- Manual age-based cleanup skips locked rooms. Explicit expiry and configured retention still apply. Admin actions show errors inside the dialog.

## Shared tab or private room?

<img align="right" src="docs/room-unlock.png" width="195" alt="A phone asking for the Weekend trip room password">

**Clipboard** is shared. Anyone signed in can see the shopping list, copy a link or download a document.

**Private rooms** need an extra password. An admin chooses **+ New tab**, names the room and sets its password. Unlocking it on a laptop does not unlock it on a phone, even under the same account. A link or QR code points to a clip; it does not grant access.

- Pin important clips, search by text or filename, and filter by type.
- Set an expiry for a clip or room. An explicit expiry also removes pinned clips.
- Change a room password to relock other sessions. The session making the change keeps access.
- Use the tab lock to prevent accidental edits and deletion. This is separate from the room password.

Room names are visible to members. **Admins can export all room text.** Room passwords control access in the app; they do not encrypt the data on disk.

<br clear="right">

## How it works

```mermaid
flowchart TD
    A[Phone or laptop] -->|Sign in and send a clip| B{Session and room access}
    B -->|Not authorized| C[Sign in or unlock the room]
    B -->|Authorized| D[MyClipboard · Node.js API]
    D -->|Text and metadata| E[(store.json)]
    D -->|Images and files| F[(Media directories)]
    D -->|After a successful save| G{Can this session see the clip?}
    G -->|Yes · WebSocket| H[Update the other device]
    G -->|No| I[Withhold the clip]
```

[Download the interactive architecture diagram](https://github.com/HoAnTrieu/clipboard-share/releases/download/v2.0.0/myclipboard.html) and open it locally to explore the source references.

One process owns the data directory. Do not run multiple instances against the same volume. Restarting the server ends browser sessions and room unlocks, but keeps accounts, clips and files.

## Deployment and storage

| Setting | Default | Purpose |
| --- | --- | --- |
| `DATA_DIR` | `/app/data` in Docker | Persistent storage for accounts, boards, clips and media |
| `MAX_CLIP_BINARY_BYTES` | `1073741824` | 1 GiB per image or file |
| `MAX_STORAGE_BYTES` | `5368709120` | 5 GiB total for referenced media |
| `CLIP_RETENTION_MS` | `0` | Automatic age limit for unpinned clips; disabled by default |
| `PUBLIC_ORIGIN` | Inferred | Set to the public HTTPS origin for shared links and WebSockets |

**Other devices:** The default Compose configuration listens only on loopback. Use an HTTPS reverse proxy with WebSocket forwarding for `/ws`, set `AUTH_COOKIE_SECURE=true`, and set `TRUST_PROXY` only for a trusted proxy. Match your proxy's upload limit to the app. Browser clipboard access and PWA installation need a secure context outside localhost.

**CasaOS (AMD64):** Import [casaos-docker-compose.yml](casaos-docker-compose.yml). This profile publishes port 3000 to the LAN and maps `/DATA/AppData/clipboard-share/data`. Make it writable by UID 1000. The Docker Hub release currently supports `linux/amd64`, not ARM64. Keep the service off the public Internet.

**Backup:** Stop the container and copy the **whole** data volume to protected storage. Both JSON downloads (`/api/admin/backup` and `/api/export`) include private text and user metadata, but omit password hashes, salts and uploaded file contents. Neither is a restorable backup.

## Realtime troubleshooting

**CasaOS:** Stop the app and back up the entire data directory. Change only the image to `hoantrieu/clipboard-share:2.1.1`. Keep your current port mapping (for example `3001:3000`) and existing `/app/data` mount. Pull the image, start the container and check `/readyz`. Reload all tabs, sign in again and verify an existing file. If a proxy still serves the old interface, purge cached `/app.js` and `/sw.js`.

**LAN and HTTPS:** Forward `/ws` upgrades, preserve the browser's Host including nonstandard ports, and have the proxy overwrite `X-Forwarded-Proto` with `https` for TLS requests. With no explicit origin list, matching HTTPS browser requests then work alongside direct LAN HTTP. The app uses Secure cookies for these HTTPS logins. Global proxy trust stays off. For HTTPS-only deployments, set `PUBLIC_ORIGIN=https://clips.example.org` (use your actual origin) and `AUTH_COOKIE_SECURE=true`, especially for QR links or proxies that rewrite Host. An explicit origin list restricts WebSockets to the listed origins.

**Syncing via HTTP** means the browser checks for changes every four seconds while WebSocket reconnects. Check container logs for `websocket_upgrade_rejected`: 403 indicates an origin mismatch, 401 indicates missing or expired authentication. A proxy can also reject upgrades before they reach the app.

**Waiting for server confirmation** means the browser sent the file and is waiting for the saved clip. After two minutes without upload progress or confirmation, check the room before retrying. A failed response can follow a successful save. The browser never automatically replays an upload.

**Upgrading from 2.0.x:** Stop the app, back up the existing data directory, then replace the image while retaining the same `/app/data` mount. Reload open tabs and sign in again.

## Upgrade from 1.x

1. Record the current image ID and volume mapping. Stop the old container, back up the entire data directory, and keep the previous image for rollback.
2. Check for non-default tabs that have no password. **A legacy tab without a password cannot be opened in 2.0 until an admin sets one.** The shared Clipboard stays accessible.
3. Reuse your existing `/app/data` mount. The new image runs as UID 1000, not root. Check write access on the directory and its contents before starting.
4. Start `hoantrieu/clipboard-share:2.1.1`. Sign in again, unlock a room and verify an existing file. If switching to the repository's Compose file, check the new loopback binding before relying on LAN access.

For a passwordless legacy tab, use an authenticated admin session to get its ID from `GET /api/boards`, then send `PUT /api/boards/<id>` with a JSON body containing `password` (at least four characters). Use HTTPS or localhost. This sets a password without moving or deleting the clips.

To roll back, stop the new instance, restore the pre-upgrade data into a separate volume and start the previous image against that copy.

## Development

Use Node.js 24–26 and npm 11 or newer. Run on a trusted development network; the native server listens on all interfaces.

```sh
npm ci
npm run check
npm start
```

`npm run check` runs ESLint, JavaScript type checks, unit tests, browser UI tests in jsdom and integration tests with isolated storage.

MyClipboard is a family-oriented remix of [Wklejka](https://github.com/krbob/wklejka) by [krbob](https://github.com/krbob). Distributed under the [MIT license](LICENSE).
