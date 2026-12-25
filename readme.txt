ROMAN ITINERARIES
=================

A searchable list of the stops on eleven ancient itineraries, with each road drawn on a map of the Roman Empire.

Antonine Itinerary: land routes: 2,752 stops, 2,602 matched (1,658 high, 887 medium, 57 low), 150 unmatched (59 with an estimated point), 94.5% complete
Antonine Itinerary: sea routes: 194 stops, 192 matched (100 high, 90 medium, 2 low), 2 unmatched (2 with an estimated point), 99.0% complete
Vicarello cups: 423 stops, 423 matched (341 high, 71 medium, 11 low), 0 unmatched (0 with an estimated point), 100.0% complete
Bordeaux Itinerary: 474 stops, 457 matched (283 high, 160 medium, 14 low), 17 unmatched (15 with an estimated point), 96.4% complete
Peutinger map: 2,650 stops, 2,312 matched (1,089 high, 1,098 medium, 125 low), 338 unmatched (24 with an estimated point), 87.2% complete
Ravenna Cosmography: 4,497 stops, 2,407 matched (724 high, 1,583 medium, 100 low), 2,090 unmatched (2 with an estimated point), 53.5% complete
Arrian's voyage round the Black Sea: 162 stops, 140 matched (77 high, 50 medium, 13 low), 22 unmatched (7 with an estimated point), 86.4% complete
Road lists on stone, clay and wood: 95 stops, 90 matched (44 high, 45 medium, 1 low), 5 unmatched (0 with an estimated point), 94.7% complete
Rutilius Namatianus' voyage up the coast: 24 stops, 23 matched (10 high, 12 medium, 1 low), 1 unmatched (0 with an estimated point), 95.8% complete
Horace's journey to Brundisium: 19 stops, 17 matched (14 high, 3 medium, 0 low), 2 unmatched (0 with an estimated point), 89.5% complete
Road lists on papyrus: 114 stops, 101 matched (55 high, 39 medium, 7 low), 13 unmatched (0 with an estimated point), 88.6% complete
All itineraries: 11,404 stops, 8,764 matched (4,395 high, 4,038 medium, 331 low), 2,640 unmatched (109 with an estimated point), 76.9% complete
All except Ravenna: 6,907 stops, 6,357 matched (3,671 high, 2,455 medium, 231 low), 550 unmatched (107 with an estimated point), 92.0% complete
Last updated: 25/12/2026 11:33

Live page (suggested address): https://www.winchesterrtt.com/roman-itineraries

FILES
- index.html, app.js: the page. It has no server and no database.
- data/itineraries.json: the data.
- LICENSE: licence (CC BY-SA 4.0) and source credits.
- SEO_Info.txt, GitHub_Topics.txt: page title, description, embed code and topics.

The background map is loaded from the Roman-Maps repository, so the map only shows when that site is online.

LIMITS
A placed stop is an identification, not a proof. Doubtful places are marked. The lines join the stops and do not follow the course of the road.

SOURCES
- Antonine Itinerary and Bordeaux Itinerary: G. Parthey and M. Pinder, Itinerarium Antonini Augusti et Hierosolymitanum (Berlin 1848), public domain (https://archive.org/details/bub_gb_uAVYqu_XP7IC). A few names and figures that are hard to read there follow O. Cuntz, Itineraria Romana I (1929).
- Vicarello cups: LIST v1.2 (Kase, Hermankova, Sobotkova, https://zenodo.org/records/10473706), CC BY 4.0, from EDCS and EDH.
- Peutinger map: OmnesViae, Rene Voorburg (https://omnesviae.org), MIT licence.
- Ravenna Cosmography: M. Pinder and G. Parthey, Ravennatis anonymi Cosmographia (Berlin 1860), public domain.
- Arrian, Periplus Ponti Euxini: Perseus Digital Library (https://www.perseus.tufts.edu/), CC BY-SA 4.0.
- Road lists on stone (Polla, Tongeren, Autun, Azraq), clay (Astorga) and wood (Vindolanda): LIST v1.2, CC BY 4.0, from EDCS and EDH.
- Road lists on papyrus (P.Ryl. 4 628 and 638, P.Oxy. 42 3052, SB XXVI 16607): Papyri.info, Duke Databank of Documentary Papyri (https://papyri.info), CC BY 3.0.
- Rutilius Namatianus, De Reditu Suo, and Horace, Satires 1.5: public domain, read in the Tesserae and Perseus copies.
- Places: Pleiades (https://pleiades.stoa.org), CC BY 3.0; GeoNames, CC BY 4.0; OpenStreetMap, (c) OpenStreetMap contributors, ODbL 1.0; ToposText; Desert Networks (CC BY 4.0); Trismegistos Geo (https://www.trismegistos.org/geo/, CC BY-SA 4.0); the Geoportale Nazionale per l'Archeologia (https://gna.cultura.gov.it, CC BY 4.0); Tabula Imperii Byzantini; Digital Britannia, (c) Mike Haken 2026, Roman Roads Research Association, CC BY-NC 4.0 (https://www.roadsofromanbritain.org/digital-britannia/downloads.html): some data for Britain, adapted; archaeological atlases of Tunisia (1893-1913) and Algeria (Gsell 1911).
- Heights of the land: GeoNames, CC BY 4.0. Miles along known roads: Itiner-e (https://itiner-e.org), CC BY 4.0, and Digital Britannia. Along coasts: Natural Earth, public domain. River mouths: GeoNames.
- Background map: The Roman Empire, AD 125 (https://www.winchesterrtt.com/roman-maps), with its own credits.
- Map viewer: OpenSeadragon, BSD licence.

MAKING THE DATA AGAIN
  python scripts\build_itineraries.py
  python _last_updated\build_publish_replica.py --all
  python scripts\build_site_data.py

(c) 2026 Mark Vickery. CC BY-SA 4.0.
