# BTS Around

An interactive Bangkok BTS travel guide built with React, Vite, and Tailwind CSS. Its railway network is an interactive schematic SVG, not a geographic map.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Features

- Explore the Sukhumvit, Silom and Gold lines on a clickable schematic route diagram.
- Select stations to see Thai and English names, line codes and nearby places.
- Search for a station or attraction, and filter places by category.
- Plan a trip between stations, with the station sequence and line changes.
- Open attraction coordinates in Google Maps.

## Data notes

The station order, names and codes are a curated snapshot based on the Bangkok BTS station directory published in [ratthai-kaona](https://github.com/nuttapatchuajeen-hue/ratthai-kaona/blob/main/stats/bkk-transit-data.js), cross-checked against the BTS route sequences in [TransitRail](https://github.com/tommy771004/TransitRail/blob/main/src/data/metroLines.ts). The schematic prioritizes route order and readability rather than geographic position.

Attractions are a hand-curated starter guide, not a complete directory; stations without curated entries show an empty state. Walking distances are estimates, and direct access is labeled separately. Google Maps links search by place name. Check local signs and opening information before travelling.
