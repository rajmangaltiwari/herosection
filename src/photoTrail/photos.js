// Photos dropped along the cursor trail, in order. Files live in public/photoTrail.

export const PHOTOS = [
  "Moraine Lake, Canada",
  "Multnomah Falls, Oregon",
  "Monument Valley, Utah",
  "Lago di Braies, Italy",
  "Khumbu, Nepal",
  "Indian Ocean, from above",
  "Beech forest, morning",
  "Tanah Lot, Bali",
  "El Capitan, Yosemite",
  "Night over the peaks",
  "Fairy Glen, Isle of Skye",
  "Desert road, the Southwest",
  "Above the clouds",
  "Lago di Braies, by boat",
  "Northern river valley",
  "Sunset tide",
  "Highland mist",
  "Rainforest bridge",
  "Blue hour ridges",
  "Edge of the valley",
].map((caption, i) => ({ src: `/photoTrail/${String(i + 1).padStart(2, "0")}.jpg`, caption }));
