/*
 * Phil's Toastie Tracker — all site content lives here.
 *
 * To add a review: copy one object in `toasties`, give it a new unique `id`
 * (lowercase-with-dashes, used in the link), fill in the fields and save.
 * Then bump CACHE_VERSION in sw.js so home-screen installs pick it up.
 *
 * Scores go from 0 to 5 in steps of 0.5.
 * `area` must match a key in `areas` (add a new area there if needed).
 * `bread` and `cheese` are just colours for the drawn photo placeholder.
 */
window.TOASTIE_DATA = {
  siteName: "Phil's Toastie Tracker",
  reviewer: "Phil",

  about:
    "I judge a toastie the way you'd judge a building: does it stand up, does it age well, " +
    "and does it make you feel something? Fuelled by doom riffs and 80s pop. " +
    "East London, one crust at a time.",

  footer: "Venues are fictional. Toasties are spiritually real.",

  categories: [
    { key: "crust",     label: "Crust",     blurb: "The façade. Colour, crunch, and whether it shatters properly." },
    { key: "melt",      label: "Melt",      blurb: "Full, even melt edge to edge. No cold core." },
    { key: "structure", label: "Structure", blurb: "Does it hold together from first bite to last?" },
    { key: "filling",   label: "Filling",   blurb: "The materials palette. Balance, quality, nerve." },
    { key: "value",     label: "Value",     blurb: "What you get for what you pay." }
  ],

  /*
   * Areas shown in the filter and on the map.
   * x / y are pin positions on the drawn map (viewBox 400 x 420).
   */
  areas: {
    "Clapton":         { x: 326, y: 62 },
    "Dalston":         { x: 82,  y: 112 },
    "Hackney Central": { x: 296, y: 166 },
    "Broadway Market": { x: 186, y: 232 },
    "Victoria Park":   { x: 296, y: 232 },
    "Hoxton":          { x: 72,  y: 278 },
    "Bethnal Green":   { x: 168, y: 340 },
    "Bow":             { x: 340, y: 346 }
  },

  toasties: [
    {
      id: "night-shift",
      name: "Night Shift",
      cafe: "Mare Street Melt",
      area: "Hackney Central",
      price: 8.5,
      filling: "Raclette, slow-caramelised onion, Marmite butter on white sourdough.",
      scores: { crust: 5, melt: 5, structure: 4.5, filling: 5, value: 4.5 },
      overall: 5.0,
      review: "Absolute monolith. The Marmite butter forms a crust you could clad a museum in.",
      structuralNote: "Perfect load distribution. Not one drop of onion escaped the envelope.",
      bread: "#B9772E",
      cheese: "#F2D27A"
    },
    {
      id: "the-iron-fist",
      name: "The Iron Fist",
      cafe: "Lea Bridge Larder",
      area: "Clapton",
      price: 9,
      filling: "Aged cheddar, Ogleshield, kimchi on seeded sourdough.",
      scores: { crust: 4.5, melt: 5, structure: 4, filling: 4.5, value: 4 },
      overall: 4.5,
      review: "Heavy, sour, loud. The kimchi cuts through the fat like a bass riff.",
      structuralNote: "Slight cantilever failure at the corners. Forgiven.",
      bread: "#A86A2C",
      cheese: "#F2C14E"
    },
    {
      id: "brutalist",
      name: "Brutalist",
      cafe: "Kiln Lane Café",
      area: "Bethnal Green",
      price: 8,
      filling: "Comté, buttered leeks, Dijon on dark rye.",
      scores: { crust: 4.5, melt: 4, structure: 5, filling: 4.5, value: 4 },
      overall: 4.5,
      review: "Honest materials, nothing hidden. A Barbican of a sandwich.",
      structuralNote: "Rye makes an exceptional structural slab.",
      bread: "#5E3A20",
      cheese: "#F0CF6A"
    },
    {
      id: "sunday-best",
      name: "Sunday Best",
      cafe: "Cobble & Crumb",
      area: "Broadway Market",
      price: 10,
      filling: "Montgomery cheddar, ham hock, piccalilli on bloomer.",
      scores: { crust: 4, melt: 4.5, structure: 3.5, filling: 4.5, value: 3 },
      overall: 4.0,
      review: "Glorious, but at a tenner I want a choir to sing when it lands.",
      structuralNote: "Piccalilli migration compromises the east façade.",
      bread: "#C98A3E",
      cheese: "#F5D48A"
    },
    {
      id: "grave-matters",
      name: "Grave Matters",
      cafe: "The Signal Box",
      area: "Dalston",
      price: 9.5,
      filling: "Stinking Bishop, roast pear, walnut on white sourdough.",
      scores: { crust: 4, melt: 4.5, structure: 3.5, filling: 4.5, value: 3.5 },
      overall: 4.0,
      review: "Smells like a crypt and tastes like heaven. Not a first-date toastie.",
      structuralNote: "Pear slices act as unintended expansion joints.",
      bread: "#B9772E",
      cheese: "#EBD9A0"
    },
    {
      id: "neon-nights",
      name: "Neon Nights",
      cafe: "Hoxton Grilled",
      area: "Hoxton",
      price: 7.5,
      filling: "Red Leicester, jalapeño, hot honey on white bloomer.",
      scores: { crust: 3.5, melt: 4, structure: 3, filling: 3.5, value: 4 },
      overall: 3.5,
      review: "Pure pop. Bright, catchy, gone in four minutes. No regrets.",
      structuralNote: "Style over substance, but what style.",
      bread: "#D09848",
      cheese: "#E8862A"
    },
    {
      id: "canal-classic",
      name: "Canal Classic",
      cafe: "Victoria Park Kiosk",
      area: "Victoria Park",
      price: 5,
      filling: "Mild cheddar, white sliced, ketchup on the side.",
      scores: { crust: 3, melt: 3, structure: 3.5, filling: 2.5, value: 5 },
      overall: 3.0,
      review: "The toastie of childhood. Eaten on a bench by the lake, it's a 5.",
      structuralNote: "Prefab, but prefab built properly.",
      bread: "#DDB06A",
      cheese: "#F2C14E"
    },
    {
      id: "concrete-and-cream",
      name: "Concrete & Cream",
      cafe: "Bow Wharf Bakehouse",
      area: "Bow",
      price: 12,
      filling: "Smoked gouda, truffle cream, mushrooms on brioche.",
      scores: { crust: 2.5, melt: 3.5, structure: 2, filling: 3, value: 1.5 },
      overall: 2.5,
      review: "Brioche is not a toastie bread. Truffle is not a personality.",
      structuralNote: "Collapsed under its own render.",
      bread: "#E0A040",
      cheese: "#E9B04A"
    }
  ]
};
