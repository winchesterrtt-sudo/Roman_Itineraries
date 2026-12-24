ROMAN ITINERARIES
=================

A searchable list of the stops on eleven ancient itineraries, with each road drawn on a map of the Roman Empire.

Antonine Itinerary: land routes: 2,752 stops, 94% with a place
Antonine Itinerary: sea routes: 194 stops, 93% with a place
Vicarello cups: 423 stops, 98% with a place
Bordeaux Itinerary: 474 stops, 95% with a place
Peutinger map: 2,650 stops, 85% with a place
Ravenna Cosmography: 4,497 stops, 51% with a place
Arrian's voyage round the Black Sea: 162 stops, 75% with a place
Road lists on stone, clay and wood: 86 stops, 97% with a place
Rutilius Namatianus' voyage up the coast: 24 stops, 96% with a place
Horace's journey to Brundisium: 19 stops, 89% with a place
Road lists on papyrus: 114 stops, 89% with a place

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
- Places: Pleiades (https://pleiades.stoa.org), CC BY 3.0; GeoNames, CC BY 4.0; OpenStreetMap, (c) OpenStreetMap contributors, ODbL 1.0; ToposText; Desert Networks (CC BY 4.0); Trismegistos Geo (https://www.trismegistos.org/geo/, CC BY-SA 4.0); the Geoportale Nazionale per l'Archeologia (https://gna.cultura.gov.it, CC BY 4.0); Tabula Imperii Byzantini; Digital Britannia, (c) Mike Haken 2026, Roman Roads Research Association, CC BY-NC 4.0 (https://www.roadsofromanbritain.org/digital-britannia/downloads.html): the positions of Carriden, West Stow, Chigwell, Stamford Bridge, Bridgend and West Wickham, moved by 50 m; archaeological atlases of Tunisia (1893-1913) and Algeria (Gsell 1911).
- Heights of the land: GeoNames, CC BY 4.0. Miles along known roads: Itiner-e (https://itiner-e.org), CC BY 4.0, and Digital Britannia.
- Background map: The Roman Empire, AD 125 (https://www.winchesterrtt.com/roman-maps), with its own credits.
- Map viewer: OpenSeadragon, BSD licence.

MAKING THE DATA AGAIN
  python scripts\build_itineraries.py
  python _last_updated\build_publish_replica.py --all
  python scripts\build_site_data.py

(c) 2026 Mark Vickery. CC BY-SA 4.0.
