# Aether

Ein stiller, mystischer Zeiger (Zeigestock), der sich um eine zentrale Schraube dreht.

Die Web-App nutzt den Kompass des Smartphones, zeigt aber zunächst keine konkrete Richtung.  
Sie kann als Progressive Web App auf dem Home-Bildschirm von iPhone und Android abgelegt werden.

## Gesten

- **Mitte tippen**: Aktivieren (der Zeiger sucht sich langsam die Position und richtet sich aus)
- **Doppel-Tipp in die Mitte**: Aktivieren oder wieder in den schwingenden Zustand zurückschalten (ohne Richtung zu verlieren)
- **Rand tippen** (vorher, unauffällig) + dezente Bestätigung (kurzes Aufleuchten):
  - Oben → Norden
  - Unten → Süden
  - Links → Westen
  - Rechts → Osten
- **Zwei Finger gleichzeitig tippen**: Normaler Reset (Richtung auf Norden, zurück zum schwingenden Zustand)
- **3× schnell auf das kleine Symbol unten rechts tippen**: Versteckte Status-Anzeige (zeigt kurz N/O/S/W)
- **5× schnell auf das kleine Symbol unten rechts tippen**: Normaler Reset mit kurzem Hinweis
- **10× schnell irgendwo auf den Bildschirm tippen**: Cache leeren und Seite neu laden

Die letzte gewählte Richtung wird gespeichert und beim nächsten Öffnen wiederhergestellt.  
Ohne vorheriges Tippen auf den Rand ist die Richtung immer Norden.

## Auf dem Home-Bildschirm installieren

### iPhone (Safari)
1. Öffne die Seite in Safari.
2. Tippe auf das Teilen-Symbol.
3. Wähle „Zum Home-Bildschirm“.

### Android (Chrome)
1. Öffne die Seite in Chrome.
2. Tippe auf die drei Punkte.
3. Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.

## Kompass-Berechtigung

Beim ersten Aktivieren fragt das Gerät (besonders iPhone) nach der Berechtigung für die Geräteorientierung.  
Diese muss erlaubt werden.

## Deployment auf Vercel

1. Lade den Ordner auf GitHub hoch.
2. Verbinde das Repository mit Vercel.
3. Vercel erkennt automatisch eine statische Seite – kein Build-Schritt nötig.
4. Fertig. Die App ist unter deiner Vercel-URL erreichbar und installierbar.

## Hinweise

- Die App funktioniert am besten im Hochformat und bei aktivierter Standort-/Kompass-Berechtigung.
- Auf manchen Geräten kann eine Kalibrierung der Kompassrichtung nötig sein (Phone in einer Acht bewegen).
- Die visuelle Darstellung ist absichtlich unauffällig und erinnert nicht an einen klassischen Kompass.
