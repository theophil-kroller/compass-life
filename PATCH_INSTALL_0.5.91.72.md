# Compass 0.5.91.71 → 0.5.91.72 – Patch-Anleitung

ZIP in den GitHub-Repository-Root entpacken und vorhandene Dateien ersetzen. Kein neuer Tresor und keine Browserdaten-Löschung.

Cloudflare Worker mit `npm run deploy:api` aus dem neuen Code deployen; **keine neue D1 Migration** (Migration 0021 aus .71 muss bereits angewendet sein). Frontend durch GitHub Pages deployen. PC: unter System → Lokaler Tresor den Cloud-Upload zuerst erfolgreich abschließen, dann Samsung wiederherstellen. Es gibt keine rückwirkende Cloud-Sicherung und keinen direkten Android-APK-Installationsschritt.

RooBar-Profil ist vorsichtig geschätzt, Sorte/Herstelleretikett nicht verifiziert. Details: `RELEASE_0.5.91.72.md`.
