SMART AIRSPACE MONITOR — ANDROID PROJECT
========================================

This is a responsive, installable Progressive Web App (PWA) for Android.
It is a non-weaponized college demonstration using synthetic/simulated tracks.

FILES
-----
index.html             App interface
style.css              Mobile-friendly dark dashboard
app.js                 Radar animation, simulated tracks, calculations, alerts, CSV export
manifest.webmanifest   PWA install metadata
sw.js                  Offline cache
README.txt             This guide

OPEN ON ANDROID
---------------
Option A — quick local preview:
1. Extract the ZIP on your phone.
2. Open index.html using a browser or a local HTML preview app.
   Note: service-worker/offline install features generally require HTTPS or localhost.

Option B — install as an app (recommended):
1. Upload these project files to a static HTTPS host you control (for example, GitHub Pages).
2. Open the published HTTPS address in Chrome on Android.
3. Open Chrome menu (⋮) and choose "Install app" or "Add to Home screen".
4. Launch it from the home screen.

You can also run it on a computer with Python installed:
  python -m http.server 8000
Then open http://localhost:8000 in that computer's browser. For phone testing on the
same Wi-Fi, use the computer's local IP address and port 8000; PWA installation needs HTTPS.

FEATURES
--------
- Animated top-down radar-style plot
- Four initial synthetic object tracks
- Track class, distance, altitude, speed and bearing
- Approximate latitude/longitude relative to editable demo station coordinates
- Configurable demo alert radius and event log
- Add synthetic tracks
- Export track history to CSV
- PWA manifest and offline service worker

IMPORTANT TECHNICAL LIMITS
--------------------------
This is a software simulation, not real radar and not a real drone/aircraft detector.
All track positions, altitudes, speeds and classes are synthetic. The latitude/longitude
values are calculated from a user-entered reference station plus simulated range/bearing.
A phone GPS receiver only gives the phone's own location; it does not locate other aircraft.
Actual sensing requires a separately designed, lawful, safety-reviewed data source.
No weapon, targeting, interception, jamming or engagement capability is included.

The CSS imports Google Fonts when internet is available; the system font fallback works offline.
