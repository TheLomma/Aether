# Aether

Ein stiller, mystischer Zeiger (Zeigefinger / Zeigestock).

Die Web-App nutzt den Kompass des Smartphones, zeigt aber zunächst keine konkrete Richtung.  
Sie kann als Progressive Web App auf dem Home-Bildschirm von iPhone und Android abgelegt werden.

## Funktionen

- **Startzustand**: Der Zeiger schwankt sanft und zeigt keine feste Richtung.
- **Aktivieren**: Tippe in die Mitte des Bildschirms → der Zeiger richtet sich aus.
- **Richtung geheim festlegen**: Tippe vorher unauffällig an den Rand des Bildschirms:
  - Oben → Norden
  - Unten → Süden
  - Links → Westen
  - Rechts → Osten
- **Reset**:
  - Tippe mit zwei Fingern gleichzeitig, oder
  - Tippe 5× schnell auf das kleine Symbol unten rechts  
    → es erscheint kurz der Hinweis „zurückgesetzt“.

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
Diese muss erlaubt werden, damit der Zeiger die Richtung finden kann.

## Deployment auf Vercel

1. Lade den Ordner auf GitHub hoch.
2. Verbinde das Repository mit Vercel.
3. Vercel erkennt automatisch eine statische Seite – kein Build-Schritt nötig.
4. Fertig. Die App ist unter deiner Vercel-URL erreichbar und installierbar.

## Hinweise

- Die App funktioniert am besten im Hochformat und bei aktivierter Standort-/Kompass-Berechtigung.
- Auf manchen Geräten kann eine Kalibrierung der Kompassrichtung nötig sein (Phone in einer Acht bewegen).
- Die visuelle Darstellung ist absichtlich unauffällig und erinnert nicht an einen klassischen Kompass.
