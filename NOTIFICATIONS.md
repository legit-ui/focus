# PlanIt - Phone Notifications Setup

## What was fixed

### Problem
The original app only fired notifications while the browser tab was **open and visible**. Once you closed or minimised the app, no reminders would fire.

### Solution — 3 layers of notification delivery

| Layer | When it fires | How |
|---|---|---|
| **In-app polling** | App is open | setInterval every 1s checks reminders |
| **Background Sync** | App is in background / minimised | Service Worker `sync` event re-checks reminder cache |
| **SW Cache Sync** | App reopened | Reminders re-synced into SW cache on visibility change |

## How it works

1. When the user **enables notifications**, the app:
   - Registers the Service Worker (`/sw.js`)
   - Syncs all reminders into the SW's Cache Storage
   - Registers a Background Sync tag (`check-reminders`)

2. The **Service Worker** (`sw.js`) handles:
   - `push` events — for server-sent push notifications (future)
   - `sync` events — fires in background to check reminder cache
   - `message` events — receives `SYNC_REMINDERS` from the app
   - `notificationclick` — opens the app when notification is tapped

3. Every time reminders are saved or the user returns to the app, they are **re-synced** to the SW cache so background checks always have current data.

## For true background push (optional advanced setup)

To send notifications even when the app is completely closed (e.g. device screen off), you need a push server:

1. Generate VAPID keys: `npx web-push generate-vapid-keys`
2. Subscribe the browser in the app using `registration.pushManager.subscribe()`
3. Send push payloads from your backend using `web-push` npm package
4. The SW `push` event handler is already implemented and ready

## Platform support

- **Android Chrome** — Full support including background sync ✅
- **iOS Safari 16.4+** — Supported when installed as PWA (Add to Home Screen) ✅
- **Desktop Chrome/Edge** — Full support ✅
- **Firefox** — Full support ✅
