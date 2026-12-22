DAILY CRUMB — FIRST LOCAL-FIRST STARTER

What this version does:
- Cream / soft pastel UI.
- Add food entries manually after confirming nutrition estimates with ChatGPT.
- Saves records in this browser's localStorage.
- Daily totals and a 7-day calorie bar chart.
- Export/import JSON backup.
- Attempts to read DateTimeOriginal from JPEG EXIF.
- Keeps meal time, photo timestamp (when readable), and record creation time separately.

What it does NOT do yet:
- No automatic AI food recognition.
- No cloud sync.
- No reliable EXIF reading for every iPhone format (HEIC and metadata-stripped images may not expose original time).
- Selected photos are previewed but not stored as image files in this starter.

To install on iPhone:
1. Host this folder on an HTTPS static host (e.g. GitHub Pages).
2. Open the HTTPS URL in Safari on iPhone.
3. Share -> Add to Home Screen.
4. Open the icon in standalone mode.

Important:
Data is local to that browser/device. Export a JSON backup regularly.
Do not put private API keys in frontend files.
