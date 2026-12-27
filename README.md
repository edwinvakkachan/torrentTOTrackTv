# torrentTOTrackTv

Automates the processing of tagged torrents and sends supported movies and TV shows to Radarr and Sonarr.

## What it does

When `server.js` runs, it:

1. Connects to PostgreSQL and qBittorrent.
2. Cleans up eligible pre-DVD entries in Radarr.
3. Reads torrents with the current date tag and stores their details in `tagged_torrent_items`.
4. Looks up pending titles on TMDb and saves the metadata.
5. Adds eligible Malayalam movies and TV shows to Radarr and Sonarr.
6. Removes old completed or unmatched torrent records.

The workflow expects the required tables and columns to already exist in PostgreSQL. The app does not create the schema.

## Requirements

- Node.js 20 or later
- PostgreSQL database with the application tables configured
- qBittorrent Web API access
- Radarr and Sonarr instances with API access
- A TMDb read access token

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.sample` to `.env` and set the values for your environment. Keep `.env` private; do not commit credentials.

3. Start the workflow:

   ```sh
   npm start
   ```

The process runs the workflow once and exits. The `log()` helper formats its timestamps in Indian Standard Time (IST).

## Logs

The app writes progress messages to standard output and errors to standard error. The workflow reports Radarr and Sonarr sync progress, TMDb search and selection details, cleanup results, and failures. The `log()` helper uses the `Asia/Kolkata` timezone and labels its timestamp `IST`; most other progress messages are currently plain console output.

Example messages:

```text
🕗 [27/12/2026, 10:30:00 IST] ⌚
Starting Radarr sync...
✓ Added Example Movie
❌ No Sonarr lookup match for Example Series
error in processtodattag Error: ...
```

With Docker Compose, view the service output with:

```sh
docker compose logs -f torrenttotraktv
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `QBITIP` | qBittorrent Web API base URL |
| `QBITUSER` | qBittorrent username |
| `QBITPASS` | qBittorrent password |
| `TMDB_READ_ACCESS_TOKEN` | TMDb API read access token |
| `RADARR_URL` | Radarr base URL |
| `RADARR_API_KEY` | Radarr API key |
| `RADARR_ROOT_FOLDER` | Root folder for regular movies |
| `RADARR_PREDVD_ROOT_FOLDER` | Root folder for pre-DVD movies |
| `RADARR_QUALITY_PROFILE_ID` | Radarr quality profile ID |
| `SONARR_URL` | Sonarr base URL |
| `SONARR_API_KEY` | Sonarr API key |
| `SONARR_ROOT_FOLDER` | Sonarr root folder for series |
| `SONARR_QUALITY_PROFILE_ID` | Sonarr quality profile ID |
| `SONARR_LANGUAGE_PROFILE_ID` | Sonarr language profile ID |
| `HA_WEBHOOKERROR_URL` | Home Assistant webhook called after workflow errors |

The sample file also includes Telegram settings for the standalone Telegram sender module.

## Docker

Configure the variables listed above in an environment file, then build and run with Docker Compose:

```sh
docker compose up --build
```

The Compose service passes environment variables into the container and runs `npm start`.
