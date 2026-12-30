# Materialien und Umgebungslicht in YORU 1.14.1

## Website und 3D-Garage

Das Titelmotiv ist eine mit OpenAI ImageGen erstellte Illustration auf Grundlage einer Spielansicht des LEON GT. Das Fahrvideo und die Bilder der acht Strecken stammen aus YORU. Für die [3D-Garage](https://leontofficial.github.io/yoru/#garage) wurden die acht Fahrzeuge aus dem Spielbestand als komprimierte Webmodelle aufbereitet. Die kleinen Vorschaubilder zeigen diese Modelle im virtuellen Studio.

Die [Lichtdemo](https://leontofficial.github.io/yoru/#licht) berechnet eine eigene Passstraße und Spiegelungen in WebGL. Sie veranschaulicht die Wirkung von Licht und Straßennässe. Das Mac-Spiel verwendet Metal und eine eigene Fahrphysik.

- Die 3D-Darstellung nutzt [Three.js r170](docs/vendor/three.LICENSE.txt) und den Decoder von [meshoptimizer](docs/vendor/meshopt.LICENSE.txt). Für beide gilt die MIT-Lizenz.
- [Barlow](docs/fonts/barlow.LICENSE.txt), [Barlow Condensed](docs/fonts/barlow-condensed.LICENSE.txt) und [IBM Plex Mono](docs/fonts/ibm-plex-mono.LICENSE.txt) werden mit der Website ausgeliefert. Für diese Schriften gilt die SIL Open Font License.

## Kiri Pass

Der fiktive Pass, sein Höhenprofil, der Schilderatlas, die Bepflanzung, die Passstation und die Geländemodelle wurden für dieses Spiel entwickelt. Die Straße wird aus den Kursdaten aufgebaut. Eine zusätzliche Kamera liefert die Umgebung für die Spiegelungen in der Motorhaube. Die Sichtweite ergibt sich aus der Tiefe der Szene und der Dichte der ortsfesten Nebelfelder. Eine feste Höhenkarte folgt dem Gelände. Lichteinfall und Blickwinkel bestimmen, wie viel Streulicht zu sehen ist. Der Regler für Bewegungsunschärfe beeinflusst am Pass die Winkelbewegung der Umgebung. Die vorhandenen Texturen und Fahrzeuge werden gemäß der folgenden Übersicht weiterverwendet. Die Referenzbilder sind nicht Bestandteil der App.

## Hikari Highway

Die endlose Gerade ist eine eigene fiktive Autobahn mit drei Spuren. Die Szenerie wird in 100-Meter-Abschnitten für die laufende Fahrt aufgebaut. Der Straßenraum wiederholt sich nach zwölf Kilometern. Ein eigener Schilderatlas, ein Mix aus Stadt, Hafen und Grünanlagen, die Pylone der Brücke und die Fahrbahnmarkierungen gehören zur 3D-Szene. Die Anzeigen und das Radar werden unmittelbar aus den Simulationsdaten gezeichnet.

## Aonami 27

Die offene Straße folgt einem für die beiden Formelwagen gezeichneten Profil aus 12 km Küstenstraße mit drei Fahrspuren. Die Simulation und die Metal-Welt verwenden dieselben Höhen, Kurven und Fahrbahnneigungen. Die Korallenbrücke, die bewegten Rotoren vor Kaze und die deutsch-japanische Navigation ergänzen die Materialien, Küstenbäume, Gebäude und Wassereffekte aus YORU. Die felsigen Inseln, der Leuchtturm an der Korallenbrücke und die drei Bergketten am Horizont sind Teil der 3D-Szene. Alle Orte und der Streckenverlauf sind fiktiv.

## Minato Bay

Die Bucht ist eine fiktive Rundstrecke. Ihr Verlauf, die drei Nebenstrecken und das Höhenprofil werden aus Kurven und Messpunkten erzeugt. Die beiden Straßenberechnungen für Fahrphysik und Metal-Grafik nutzen dieselbe Form. Brücke, Containerterminal, Fähren, Tunnelanlage, Küstenhang, Dorf, Industrieanlagen, Geschäfte, Riesenrad und die Lichtquellen sind lokale 3D-Geometrie. Die Schilder entstehen unter anderem mit `scripts/MinatoBoards.swift` und `Model/MinatoSigns.cpp`.

Die Lichtstimmung verwendet die unten genannten lokalen Himmelspanoramen. Felsstrukturen verbinden den Gesteinsscan mit einem berechneten Bewuchs. Auf nassem Asphalt und im Hafenwasser werden Teile der Szene aus gespiegelten Kameras gerendert. Auf Glas und Lack ergänzen gerichtete Reflexionen die Lichtquellen. Die Bewegungsunschärfe an den Rädern folgt der Drehachse. Der stehende Bremssattel bleibt getrennt.

## VELTRA V27

Das für den VELTRA V27 erstellte 3D-Modell liefert die Geometrie aller 575 Meshes mit 1.236.596 Dreiecken, den Dekorsatz, die Carbonstruktur, die Normalenkarte und das Display. Die 16 Baugruppen für die Darstellung im Spiel erhalten die Originaldreiecke. Das Spiel ergänzt die Mechanik für Haube und Stützen, Lenkrad, aktive Heckklappe am Flügel, Räder und die Reaktion des heißen Metalls. Das Cockpit zeigt Live-Fahrdaten. Die V6-Hybrid-Abstimmung, Leistungswerte und der Motorklang sind für YORU erstellt. Sie stammen aus keiner Hersteller-Telemetrie.

## Fahrzeuge

Die drei folgenden Vorlagen stammen aus der bereitgestellten Auswahl von Mint. Die verlinkten Modellseiten geben für die Ausgangsmodelle [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.de) an.

| Ausgangsmodell | Umsetzung |
|---|---|
| [Formula Race Car](https://mint.gg/free-3d-models/formula-race-car) | Querschnitte, Radstand und Proportionen als Ausgangspunkt für die neu modellierte Karosserie, Radaufhängungen, Flügel, Halo, Innenraum, Spiegel und Reifen |
| [1990s Tuner Coupe](https://mint.gg/free-3d-models/1990s-tuner-coupe) | Neu aufgebaute Karosserie mit eigener Verglasung, Beleuchtung, Felgen, Instrumenten und Innenraum |
| [Drift Sedan](https://mint.gg/free-3d-models/drift-sedan) | Eigenständige Netze für Karosserie, Fahrwerk, Licht, Cockpit und Anbauteile |

Die App lädt die daraus erstellten Spielmodelle und Texturen. Sie enthält weder das Archiv noch die drei GLB-Dateien. Die Angabe CC0 bezieht sich auf das jeweilige Ausgangswerk. Eine Freigabe fremder Marken, Fahrzeugdesigns oder sonstiger Rechte ist damit nicht zugesichert.

Der LEON GT entwickelt das bestehende Fahrzeugmodell mit eigenen Leuchten, Flächen, Flügel, Schürzen und Lackgrafik weiter. Sein Aufbau basiert auf der früheren Fahrzeuggeometrie des Projekts und den bereitgestellten Ansichten. Die Instrumentierung dient auch als Ausgangspunkt für verwandte Cockpits. Die Referenzbilder und Videos sind nicht in der App enthalten.

Die zwölf Fahrzeugtypen des Straßenverkehrs entstehen prozedural in `Model/Coachwork/Traffic`. Die vormals starren Bestandteile sind für Karosserie, Scheiben, Scheinwerfer, Radnaben und Reifen getrennt aufgebaut.

## Tokyo Expressway

Für den Tokyo Expressway berechnet `scripts/Surfaces.cpp` vier eigene, nahtlos wiederholbare Texturen. Sie enthalten die Oberflächenneigung von Betonguss und Asphaltkörnern, Ablaufspuren, Mulden, Längsrillen und das Blattwerk der Straßenbäume. Der Belag kombiniert die Gesteinskörnung mit dem vorhandenen Asphalt von Poly Haven. Unterschiedliche Filterstufen dämpfen feine Details in der Ferne. Die Lackschicht der Autos spiegelt das Licht über der Pigmentstruktur.

Für die Nachtfahrt in Shibaura entstehen die Leuchtkästen und Ziffern in `scripts/Lanterns.swift` mit Systemschriften des Mac. Ihre Motive, die Hafenhallen, die Promenade, die Hochbahn und das Riesenrad sind für diese Strecke entworfen. Die Zahlen an der Tankstelle sind fiktiv.

Der Metal-Renderer berechnet für bis zu sechs Leuchtschilder in der Nähe den farbigen Lichtschein auf Straßenrand und Fahrbahn. Richtung und Größe ihrer Reflexionen auf den Autos ergeben sich aus der Geometrie der Schilder. Die Lichtfarben sind für die acht Motive angenähert. Die Wolkenschichten entstehen prozedural. Der Auspuffstrahl wird in einem eigenen HDR-Puffer räumlich berechnet und erhält vor der Farbausgabe einen weichen Lichtschein (Emissive Bloom). Der Nebel wird entlang der Sichtstrahlen integriert.

## Wasser und Schatten am Tokyo Expressway

Hafenbecken und Asphalt erhalten getrennte Spiegelbilder. Eine Kamera unter dem mittleren Wasserspiegel zeichnet Ufer, Leuchtreklame und Riesenrad aus dem passenden Winkel. Der Renderer versetzt und filtert dieses Bild mit der aktuellen Wellenneigung. Die Aufnahme der Umgebung ist maximal 1024 Pixel breit, in der kleinsten Qualitätsstufe 640 Pixel. Sie enthält keine zweite Berechnung des Straßenverkehrs. Kleine Lichter am Kai erhalten zusätzliche Glanzpunkte.

Auf der Straße bestimmen die Höhe der Körner, Spurrinnen und Regenmenge, wo sich flache Pfützen bilden. Die Regenringe laufen in Weltkoordinaten über Asphalt und Markierungen. Der Scheinwerfer nutzt eine Tiefenkarte für die Schatten auf der Fahrbahn und im Nebel. Die beiden stärksten Laternen am Auto werfen vereinfachte weiche Schatten. Die Bewegung der Boost-Flamme und ihr Reflex hängen von Fahrgeschwindigkeit, Drehzahl und Zeit ab. Diese Verfahren nähern die Physik in Echtzeit an.

## Kurobe

Das Kurobe-Tal ist eine frei entworfene Alpenstrecke mit japanischer Beschilderung. Das Bergpanorama beruht auf einer Aufnahme am Lago d’Isola. Die Strecke ist keine geografisch genaue Abbildung des Kurobe-Tals. Die Waldhänge, Felsgalerie, Bogenstaumauer und Eisenbahn sind eigene 3D-Geometrie. Die Baumkronen wurden aus prozedural erzeugten Ästen und Blättern berechnet. Die Wasseroberfläche spiegelt die Umgebung aus einer zweiten Kameraperspektive.

Die Sagami-Küste und der Hakone-Pass sind frei gestaltete, von Japan inspirierte Strecken. Gelände, Boote, Windturbinen, Leuchtturm, Seetor, Zedern, Brücken und Holzhäuser entstehen im Spiel aus eigener Geometrie. Metal berechnet Wellen, Licht, Gipfel und die umliegenden Bergketten.

Die Frontpartien, Lüftungskanäle, Lichtleiter und Innenräume von RAIJIN R6, AKARI S und KAI V10 sowie die Ausfahrt und die drei Stadtviertel sind eigene, prozedural erzeugte Geometrie. Die fiktive Strecke ist durch Orte in Tokio inspiriert. „Nachtlinie“ entsteht in Echtzeit durch Synthese von Melodie, Akkorden, Bass und Schlagzeug. Die Musik verwendet keine externen Samples.

In YORU 1.6 entstehen die acht Pkw, die vier Nutzfahrzeuge, Kräne, das Riesenrad, die Hochbahn und die Bäume prozedural aus eigener Geometrie. Es wurden für diese Erweiterung keine fremden Fahrzeugdateien oder Videos eingebunden.


Alle folgenden Texturen und Panoramen von [Poly Haven](https://polyhaven.com/) liegen lokal in der App. Die Originaldateien stehen unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Die [Lizenzangaben von Poly Haven](https://polyhaven.com/en/license) gelten unabhängig von der Spiellizenz.

| Quelle | Verwendung im Spiel |
| --- | --- |
| [Lago d’Isola](https://polyhaven.com/a/lago_disola) | Fernes Bergpanorama, aus dem HDR-Bild aufbereitet |
| [Rock Face 03](https://polyhaven.com/a/rock_face_03) | Gestein und Oberflächennormalen der Felswände |
| [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) | Vegetation zwischen den Felsen |
| [Forest Floor](https://polyhaven.com/a/forest_floor) | Waldboden unter den Baumgruppen |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Fahrbahnfarbe, Oberflächenstruktur und Rauheit |
| [Concrete](https://polyhaven.com/a/concrete) | Betonfarbe und kleine Unebenheiten an Bauwerken |
| [Leather White](https://polyhaven.com/a/leather_white) | Narbung der Lederflächen im Cockpit |
| [Industrial Sunset 02 • Pure Sky](https://polyhaven.com/a/industrial_sunset_02_puresky) | HDR-Panorama für den Abendhimmel |
| [Kloppenheim 03 • Pure Sky](https://polyhaven.com/a/kloppenheim_03_puresky) | HDR-Panorama für den Tageshimmel |
| [Modern Buildings Night](https://polyhaven.com/a/modern_buildings_night) | Zusätzliche Spiegelungen entfernter Stadtlichter auf Fahrzeugen |

YORU berechnet die örtlichen Spiegelungen von Straße, Verkehr und Gebäuden während der Fahrt. Für die Texturen und das Umgebungslicht ist keine Internetverbindung erforderlich.

Die Tokyo Expressway ist eine fiktive Strecke aus der lokalen Unreal-Entwicklung von YORU. Ihr Metal-Renderer verwendet die aufbereiteten Asphalt-, Beton-, Leder- und Stadtaufnahmen aus dieser Liste. Die Verkehrsmodelle und der LEON GT wurden aus dem vorhandenen Spielbestand übernommen.
