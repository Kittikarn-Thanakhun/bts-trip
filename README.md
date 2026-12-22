# BTS Around

An interactive, bilingual Bangkok BTS travel guide built with React, Vite, and semantic CSS. Its railway network is an interactive schematic SVG, not a geographic map.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Features

- Explore the Sukhumvit, Silom and Gold lines on a clickable schematic route diagram.
- Switch between Thai and English, with Thai as the default language.
- Choose light or dark mode; the preference is saved in local storage.
- Select stations to see bilingual names and nearby places with images, walking details and map links.
- Search stations and attractions with keyboard-accessible suggestions.
- Plan a trip between stations with transfer-aware routing and shareable URL state.
- Filter curated places by category and open their coordinates in Google Maps.

## Data notes

The station order, names and codes are a curated snapshot based on the Bangkok BTS station directory published in [ratthai-kaona](https://github.com/nuttapatchuajeen-hue/ratthai-kaona/blob/main/stats/bkk-transit-data.js), cross-checked against the BTS route sequences in [TransitRail](https://github.com/tommy771004/TransitRail/blob/main/src/data/metroLines.ts). The schematic prioritizes route order and readability rather than geographic position.

Attractions include the places from the supplied Green Line guide, including its access and onward-travel caveats. Photos are used only when their source title identifies the listed venue and a reusable license is available; each photo card links to its source and displays its creator and license. Where no exact reusable photo could be verified, the app does not substitute a generic photo; it provides a Wikimedia Commons image search instead. Google Maps links use coordinates where available and place-name searches otherwise. Check local access and opening information before travelling.

Hero photograph: [BTS Siam Station.JPG](https://commons.wikimedia.org/wiki/File:BTS_Siam_Station.JPG) by Terence Ong, used under [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/).

Attraction photographs (each linked from its card to the source file page):

- [The main hall of Siam Paragon Center](https://commons.wikimedia.org/wiki/File:The_main_hall_of_Siam_Paragon_Center,_Bangkok,_Thailand.jpg) — Vyacheslav Argenberg, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [SEA LIFE Bangkok Ocean World](https://commons.wikimedia.org/wiki/File:SEA_LIFE_Bangkok_Ocean_World_in_2018_(11).jpg) — กสิณธร ราชโอรส, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [MBK Bangkok](https://commons.wikimedia.org/wiki/File:MBK_Bangkok_1.jpg) — Christian Henrich, [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/).
- [CentralWorld](https://commons.wikimedia.org/wiki/File:CentralWorld,_Bangkok.jpg) — Slyronit, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Chatuchak Weekend Market](https://commons.wikimedia.org/wiki/File:Chatuchak_Weekend_Market,_Bangkok,_Thailand_(4570440063).jpg) — yeowatzup, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Erawan Shrine](https://commons.wikimedia.org/wiki/File:Erawan_Shrine_Bangkok_2021_May.jpg) — Chainwit., [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Lumphini Park](https://commons.wikimedia.org/wiki/File:Parque_Lumphini,_Bangkok,_Tailandia,_2013-08-22,_DD_01.jpg) — Diego Delso, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Benjakitti Forest Park](https://commons.wikimedia.org/wiki/File:Benjakitti_Forest_Park_(I).jpg) — Supanut Arunoprayote, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Wachirabenchatat Park](https://commons.wikimedia.org/wiki/File:Wachirabenchatat_Park_-_Bangkok_-_Thailand.jpg) — Garonzi Stefania, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Erawan Museum](https://commons.wikimedia.org/wiki/File:Erawan_Museum_-_Samut_Prakan,_Thailand_(4989773757).jpg) — Mike Behnken, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Royal Thai Air Force Museum](https://commons.wikimedia.org/wiki/File:Grumman_F8F-1_Bearcat_at_the_Royal_Thai_Air_Force_Museum.jpg) — Mztourist, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
