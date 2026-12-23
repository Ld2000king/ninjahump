// The score. Every tune is written here as plain notes and played live by audio.js, so there are no sound files to download.
// A part is eight bars. chords: one per bar, root + octave + kind (none = major, m = minor, p = open fifth).
// lead: eight tokens a bar, one per eighth note. '-' holds the note, '.' is silence.
// form: the order parts are played in: [part, lead instrument, drums]. After the last one the tune starts over.
// arp: which chord notes the accompaniment plucks, one per eighth note. bass: 'x' plays the root, 'o' the octave above.
export const SONGS = {
  // Main menu: a warm walk along the river
  menu: {
    bpm: 84, arp: ['koto', '0 2 3 4 5 4 3 2', 0.3], bass: ['pluck', 'x...x...', 0.4], pad: 0.5, leadVol: 0.5,
    parts: {
      A: { chords: 'G2 E2m C3 D3 G2 E2m A2m D3', lead: 'D5 - E5 G5 A5 - G5 - | E5 - D5 B4 D5 - - - | E5 - G5 A5 B5 - A5 G5 | A5 - - - F#5 - - - | B5 - A5 G5 A5 - G5 E5 | G5 - E5 D5 E5 - - - | C5 - E5 G5 A5 - G5 E5 | D5 - - - - - . .' },
      B: { chords: 'C3 D3 B2m E2m C3 D3 G2 G2', lead: 'G5 - E5 G5 C6 - B5 G5 | A5 - F#5 A5 D6 - - - | B5 - A5 F#5 D5 - F#5 - | E5 - G5 - B5 - - - | C6 - B5 A5 G5 - E5 - | F#5 - A5 - D5 - E5 F#5 | G5 - - - D5 - B4 - | G4 - - - - - . .' }
    },
    drums: { none: {}, soft: { wood: '....x.......x...', shaker: 'x...x...x...x...' } },
    form: [['A', 'flute', 'none'], ['B', 'koto', 'soft'], ['A', 'koto', 'soft'], ['B', 'flute', 'soft']]
  },
  // Shop: light and cheeky
  shop: {
    bpm: 112, arp: ['koto', '. 2 . 3 . 2 . 3', 0.28], bass: ['pluck', 'x...o...', 0.5], leadVol: 0.45,
    parts: {
      A: { chords: 'C3 A2m F2 G2 C3 A2m D3m G2', lead: 'C5 . E5 G5 . E5 G5 . | A5 . G5 E5 . C5 . . | F5 . A5 C6 . A5 F5 . | G5 . D5 G5 B5 . . . | C6 . B5 G5 . E5 G5 . | A5 . E5 A5 . C6 A5 . | F5 . D5 F5 A5 . F5 D5 | G5 . B4 . D5 . . .' },
      B: { chords: 'F2 G2 E2m A2m F2 G2 C3 C3', lead: 'A5 - C6 A5 F5 . C5 . | B5 - D6 B5 G5 . D5 . | G5 . B5 . E5 . G5 B5 | A5 - - E5 C5 . . . | F5 . F5 A5 C6 . A5 . | D6 . B5 . G5 . B5 . | C6 . G5 E5 C5 . . . | . . . . G5 . G5 .' }
    },
    drums: { on: { wood: 'x..x..x.x..x..x.', shaker: '..x...x...x...x.' } },
    form: [['A', 'koto', 'on'], ['B', 'flute', 'on'], ['A', 'bell', 'on'], ['B', 'koto', 'on']]
  },
  // Bamboo river
  valley: {
    bpm: 104, arp: ['koto', '0 2 3 2 4 3 2 3', 0.3], bass: ['pluck', 'x..xx...', 0.45], pad: 0.35, leadVol: 0.46,
    parts: {
      A: { chords: 'A2m F2 C3 G2 A2m F2 E2m A2m', lead: 'A4 - C5 D5 E5 - - D5 | C5 - D5 C5 A4 - - - | G4 - A4 C5 D5 - E5 - | D5 - - C5 D5 - . . | E5 - G5 E5 D5 - C5 D5 | C5 - A4 - - - C5 D5 | B4 - D5 E5 G5 - E5 D5 | E5 - D5 C5 A4 - . .' },
      B: { chords: 'F2 G2 A2m A2m F2 G2 C3 E2m', lead: 'A5 - G5 - F5 - A5 - | B5 - A5 G5 D5 - G5 - | A5 - - E5 A5 - C6 - | A5 - G5 E5 - - D5 E5 | F5 - A5 C6 - A5 G5 F5 | G5 - B5 D6 - B5 A5 G5 | E5 - G5 C6 B5 - G5 - | B4 - E5 G5 E5 - D5 B4' }
    },
    drums: { light: { taiko: 'x.......x.......', wood: '....x..x....x...' }, full: { taiko: 'x..x..x.x..x....', wood: '....x.......x..x', shaker: 'x.x.x.x.x.x.x.x.' } },
    form: [['A', 'flute', 'light'], ['B', 'koto', 'full'], ['A', 'koto', 'light'], ['B', 'flute', 'full']]
  },
  // Maple forest: an autumn festival, flutes over quick drums
  maple: {
    bpm: 116, arp: ['koto', '0 3 2 4 0 3 4 2', 0.28], bass: ['pluck', 'x.xox.x.', 0.44], pad: 0.3, leadVol: 0.44,
    parts: {
      A: { chords: 'D2m D2m C3 A2m A#2 C3 D2m D2m', lead: 'D5 - F5 G5 A5 - G5 F5 | D5 - - F5 D5 - C5 - | E5 - G5 A5 C6 - A5 G5 | E5 - D5 C5 A4 - - - | D5 - F5 A5 A#5 - A5 F5 | G5 - E5 G5 C6 - - A5 | A5 - G5 F5 D5 - F5 G5 | D5 - - - - - . .' },
      B: { chords: 'A#2 C3 D2m D2m G2m A2m A#2 A2', lead: 'F5 - A#5 - D6 - C6 A#5 | G5 - C6 - E6 - D6 C6 | D6 - A5 - F5 - A5 C6 | D6 - - - A5 - G5 - | A#5 - G5 A#5 D6 - A#5 G5 | A5 - E5 A5 C6 - A5 - | A#5 - A5 G5 F5 - D5 F5 | E5 - - - A4 - C#5 E5' }
    },
    drums: { light: { taiko: 'x...x.x.x.......', wood: '..x...x...x.x...' }, full: { taiko: 'x..xx.x.x..x.xx.', wood: '..x...x...x...x.', shaker: 'x.x.x.x.x.x.x.x.' } },
    form: [['A', 'flute', 'light'], ['B', 'flute', 'full'], ['A', 'koto', 'full'], ['B', 'reed', 'full']]
  },
  // Neon city: synthesizers
  neon: {
    bpm: 122, arp: ['blip', '0 3 2 4 3 5 4 2', 0.16], bass: ['synth', 'xxoxxxox', 0.34], pad: 0.3, leadVol: 0.26,
    parts: {
      A: { chords: 'E2m C2 G2 D2 E2m C2 A2m B2m', lead: 'E5 . G5 . B5 . A5 G5 | E5 - - . G5 . E5 . | D5 . G5 . B5 . D6 B5 | A5 - - - F#5 - D5 . | E5 . G5 . B5 . E6 D6 | B5 - G5 . E5 - . . | C6 - B5 A5 E5 . A5 . | B5 - - - - - . .' },
      B: { chords: 'C2 D2 E2m E2m C2 D2 B2m E2m', lead: 'G5 - E5 G5 C6 - B5 A5 | A5 - F#5 A5 D6 - C6 A5 | B5 - - G5 E5 - G5 B5 | E6 - D6 B5 G5 - - - | C6 - C6 B5 G5 - E5 G5 | D6 - D6 A5 F#5 - A5 D6 | B5 - F#5 - D5 - F#5 B5 | E5 - - - . . . .' }
    },
    drums: { half: { kick: 'x.......x.......', shaker: '..x...x...x...x.' }, full: { kick: 'x...x...x...x...', snare: '....x.......x...', shaker: '..x...x...x...x.' } },
    form: [['A', 'lead', 'half'], ['B', 'lead', 'full'], ['A', 'bell', 'full'], ['B', 'lead', 'full']]
  },
  // Ice city: bells over still air
  ice: {
    bpm: 88, arp: ['bell', '0 . 3 . 4 . 3 .', 0.14], bass: ['pluck', 'x.......', 0.45], pad: 0.7, leadVol: 0.36,
    parts: {
      A: { chords: 'B2m G2 D3 A2 B2m G2 E2m F#2m', lead: 'F#5 - - D5 B4 - - - | D5 - - B4 G5 - F#5 - | A5 - - F#5 D5 - - - | E5 - - - C#5 - E5 - | F#5 - B5 - A5 - F#5 - | G5 - - F#5 D5 - - - | E5 - G5 - B5 - A5 G5 | F#5 - - - - - - -' },
      B: { chords: 'G2 A2 F#2m B2m G2 A2 D3 D3', lead: 'B5 - - - D6 - B5 - | C#6 - - A5 E5 - - - | A5 - - - C#6 - A5 - | B5 - F#5 - D5 - - - | G5 - B5 - D6 - - B5 | E6 - - C#6 A5 - - - | D6 - - - A5 - F#5 - | D5 - - - - - . .' }
    },
    drums: { none: { shaker: 'x.......x.......' }, soft: { taiko: 'x.........x.....', shaker: 'x...x...x...x...' } },
    form: [['A', 'bell', 'none'], ['B', 'flute', 'soft'], ['A', 'koto', 'soft'], ['B', 'bell', 'soft']]
  },
  // Lantern city: a night walk among the lights
  night: {
    bpm: 94, arp: ['koto', '0 . 2 4 . 3 . 2', 0.26], bass: ['pluck', 'x...x..x', 0.42], pad: 0.6, leadVol: 0.38,
    parts: {
      A: { chords: 'F#2m D2 E2 C#2m F#2m D2 B2m C#2', lead: 'C#5 - F#5 - A5 - G#5 F#5 | F#5 - - D5 A4 - - - | B4 - E5 - G#5 - F#5 E5 | C#5 - - - E5 - G#5 - | A5 - - F#5 C#6 - A5 - | F#5 - A5 - D6 - - C#6 | B5 - F#5 - D5 - F#5 B5 | G#5 - - - F5 - C#5 -' },
      B: { chords: 'D2 E2 F#2m A2 D2 E2 F#2m F#2m', lead: 'A5 - - F#5 D5 - F#5 A5 | B5 - - G#5 E5 - - - | C#6 - A5 - F#5 - A5 - | E5 - - C#5 E5 - A5 - | D6 - C#6 A5 F#5 - A5 D6 | E6 - - B5 G#5 - B5 - | C#6 - A5 - F#5 - G#5 A5 | F#5 - - - - - . .' }
    },
    drums: { hush: { shaker: 'x.....x.x.....x.', wood: '........x.......' }, walk: { taiko: 'x.......x..x....', wood: '....x.......x..x', shaker: 'x...x...x...x...' } },
    form: [['A', 'koto', 'hush'], ['B', 'bell', 'walk'], ['A', 'flute', 'walk'], ['B', 'koto', 'walk']]
  },
  // Lava city: war drums and horns
  lava: {
    bpm: 114, arp: ['koto', '0 0 1 0 2 0 1 0', 0.3], bass: ['synth', 'x.xxx.xx', 0.3], pad: 0.25, leadVol: 0.36,
    parts: {
      A: { chords: 'E2p E2p F2p E2p E2p E2p G2p F2p', lead: 'E4 - - - F4 - E4 - | B4 - - - - - A4 - | C5 - - A4 F4 - - - | E4 - - - - - . . | E4 - G4 - B4 - D5 - | E5 - - - D5 - B4 - | D5 - B4 - G4 - - - | F4 - A4 - C5 - - -' },
      B: { chords: 'A2m F2 G2 E2m A2m F2 F2 E2p', lead: 'A4 - C5 - E5 - D5 C5 | C5 - A4 - F4 - - - | B4 - D5 - G5 - F5 D5 | E5 - - B4 G4 - - - | E5 - C5 - A4 - C5 E5 | F5 - - E5 C5 - A4 - | C5 - A4 - F4 - A4 - | E4 - - - - - . .' }
    },
    drums: { march: { taiko: 'x.....x.x...x...', low: 'x...............' }, war: { taiko: 'x..xx.x.x..xx.xx', low: 'x.......x.......', shaker: 'x...x...x...x...' } },
    form: [['A', 'brass', 'march'], ['B', 'brass', 'war'], ['A', 'koto', 'war'], ['B', 'brass', 'war']]
  },
  // City of pyramids: a reed pipe over hand drums
  desert: {
    bpm: 102, arp: ['koto', '0 . 2 3 . 2 3 .', 0.26], bass: ['pluck', 'x..x..x.', 0.45], pad: 0.3, leadVol: 0.3,
    parts: {
      A: { chords: 'D2 D2 D#2 D2 G2m D2 D#2 D2', lead: 'D5 - D#5 F#5 G5 - F#5 D#5 | D5 - - - A4 - - - | A#4 - D5 D#5 G5 - D#5 D5 | F#5 - D#5 - D5 - - - | G5 - A5 A#5 A5 - G5 - | F#5 - - G5 A5 - - - | A#5 - A5 G5 D#5 - G5 - | F#5 D#5 D5 - - - . .' },
      B: { chords: 'G2m D2 C3m D2 G2m D#2 D#2 D2', lead: 'A#5 - - A5 G5 - D5 - | A5 - F#5 - D5 - - - | G5 - D#5 - C5 - D#5 G5 | F#5 - G5 F#5 D#5 - D5 - | D5 - G5 - A#5 - D6 - | A#5 - - G5 D#5 - - - | D#5 - G5 - A#5 - A5 G5 | F#5 - - - D5 - . .' }
    },
    drums: { light: { taiko: 'x.....x.........', wood: '..x.x...x.x.x...' }, full: { taiko: 'x..x..x.x...x...', wood: '..x.x.x...x.x.xx', shaker: 'x.x.x.x.x.x.x.x.' } },
    form: [['A', 'reed', 'light'], ['B', 'koto', 'full'], ['A', 'koto', 'full'], ['B', 'reed', 'full']]
  },
  // Snow peak: a brave climb in the wind
  snow: {
    bpm: 108, arp: ['bell', '0 2 4 2 3 4 5 4', 0.12], bass: ['pluck', 'x..xx.x.', 0.44], pad: 0.5, leadVol: 0.4,
    parts: {
      A: { chords: 'E2 B2 C#3m A2 E2 B2 A2 B2', lead: 'G#4 - B4 E5 - - F#5 G#5 | F#5 - D#5 - B4 - - - | E5 - G#5 - C#6 - B5 G#5 | A5 - - E5 C#5 - E5 - | G#5 - B5 - E6 - D#6 B5 | F#5 - B5 - D#6 - - - | C#6 - A5 - E5 - A5 C#6 | B5 - - - F#5 - D#5 -' },
      B: { chords: 'A2 B2 G#2m C#3m A2 B2 E2 E2', lead: 'C#6 - A5 C#6 E6 - C#6 A5 | D#6 - B5 - F#5 - B5 - | B5 - G#5 - D#5 - G#5 B5 | C#6 - - - G#5 - E5 - | A5 - C#6 - E6 - - D#6 | B5 - F#5 B5 D#6 - F#6 - | E6 - B5 - G#5 - B5 - | E5 - - - - - . .' }
    },
    drums: { climb: { taiko: 'x.....x.x.......', shaker: 'x...x...x...x...' }, storm: { taiko: 'x..x..x.x..x..x.', wood: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' } },
    form: [['A', 'flute', 'climb'], ['B', 'brass', 'storm'], ['A', 'koto', 'storm'], ['B', 'flute', 'storm']]
  },
  // The sorcerer's city
  shadow: {
    bpm: 90, arp: ['bell', '0 . 2 . 4 . 2 .', 0.12], bass: ['synth', 'x...x.x.', 0.26], pad: 0.75, leadVol: 0.34,
    parts: {
      A: { chords: 'C2m C2m G#2 G2 C2m C#2 G#2 G2', lead: 'G5 - - D#5 C5 - - - | G5 - - F#5 D#5 - C5 - | G#5 - - D#5 C5 - D#5 - | B4 - D5 - G5 - - - | C6 - - G5 D#5 - G5 - | G#5 - F5 - C#5 - - - | C5 - D#5 - G#5 - C6 - | B5 - - - G5 - - -' },
      B: { chords: 'F2m C2m C#2 G2 F2m C2m G2 C2m', lead: 'G#5 - F5 - C5 - F5 - | G5 - - D#5 C5 - - - | F5 - G#5 - C#6 - - G#5 | B5 - G5 - D5 - - - | C6 - G#5 - F5 - G#5 C6 | D#6 - - C6 G5 - - - | D6 - B5 - G5 - F5 D5 | C5 - - - - - . .' }
    },
    drums: { heart: { low: 'x..x............' }, dark: { low: 'x..x......x.....', taiko: '........x.....x.', shaker: '....x.......x...' } },
    form: [['A', 'bell', 'heart'], ['B', 'flute', 'dark'], ['A', 'reed', 'dark'], ['B', 'bell', 'dark']]
  },
  // Boss fights. audio.js moves the key for each boss
  boss: {
    bpm: 146, arp: ['koto', '0 2 1 2 3 2 1 2', 0.3], bass: ['synth', 'xxxxxxxx', 0.3], pad: 0.25, leadVol: 0.36,
    parts: {
      A: { chords: 'A2m A2m A#2 A2m A2m F2 G2 E2', lead: 'A4 - - - . . A4 C5 | E5 - - D5 C5 - A4 - | D5 - - F5 - - D5 A#4 | A4 - - - - - . . | C5 - - E5 - - A5 G5 | F5 - - C5 - - A4 - | G5 - - D5 - - B4 D5 | E5 - - - G#5 - - -' },
      B: { chords: 'D2m A2m D2m E2 F2 G2 A2m E2', lead: 'F5 - D5 F5 A5 - F5 D5 | E5 - C5 E5 A5 - - - | D5 - F5 A5 D6 - A5 F5 | G#5 - - E5 B4 - - - | A5 - - F5 C5 - F5 A5 | B5 - - G5 D5 - G5 B5 | C6 - B5 A5 E5 - A5 C6 | B5 - - - G#5 - - -' }
    },
    drums: { war: { taiko: 'x..x..x.x..x..x.', low: 'x.......x.......', shaker: 'x.x.x.x.x.x.x.x.' }, all: { taiko: 'x.xx..x.x.xx.xxx', low: 'x.......x.......', snare: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' } },
    form: [['A', 'brass', 'war'], ['B', 'brass', 'all'], ['A', 'koto', 'all'], ['B', 'brass', 'all']]
  },
  // Races: a chase
  race: {
    bpm: 154, arp: ['koto', '0 . 2 0 . 2 3 .', 0.26], bass: ['pluck', 'x.xox.xo', 0.42], leadVol: 0.42,
    parts: {
      A: { chords: 'E2m E2m G2 A2m E2m C2 D2 E2m', lead: 'E5 G5 A5 B5 A5 G5 E5 D5 | E5 G5 A5 D6 B5 A5 G5 A5 | B5 - G5 B5 D6 - B5 G5 | A5 - - E5 A5 - C6 - | B5 A5 G5 E5 G5 A5 B5 D6 | E6 - D6 C6 G5 - E5 G5 | F#5 A5 D6 A5 F#5 - A5 - | E5 - - - . . B4 D5' },
      B: { chords: 'C2 D2 E2m E2m C2 D2 G2 B2m', lead: 'G5 - C6 - E6 - D6 C6 | D6 - A5 - F#5 - A5 D6 | B5 - - G5 E5 - G5 B5 | E6 - D6 B5 G5 - A5 B5 | C6 - G5 - E5 - G5 C6 | A5 - D6 - F#6 - E6 D6 | B5 - D6 B5 G5 - D5 G5 | F#5 - B5 - D5 - F#5 B5' }
    },
    drums: { run: { taiko: 'x..x..x.x..x..x.', wood: '....x.......x...', shaker: '..x...x...x...x.' }, all: { taiko: 'x..x..x.x..x.xx.', snare: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' } },
    form: [['A', 'koto', 'run'], ['B', 'flute', 'all'], ['A', 'koto', 'all'], ['B', 'brass', 'all']]
  }
};

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = s => { const m = /^([A-G])(#?)(\d)$/.exec(s); if (!m) throw new Error('Bad note: ' + s); return STEP[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12; };
const chord = s => { const m = /^([A-G]#?\d)([mp]?)$/.exec(s); if (!m) throw new Error('Bad chord: ' + s); return { root: midi(m[1]), notes: { '': [0, 4, 7], m: [0, 3, 7], p: [0, 7] }[m[2]] }; };

// Text to notes: lead becomes [bar][eighth] = { m, len } or undefined
const line = text => {
  const bars = text.split('|').map(b => b.trim().split(/\s+/)); let held = null;
  if (bars.length !== 8 || bars.some(b => b.length !== 8)) throw new Error('A lead needs 8 bars of 8: ' + text);
  return bars.map(b => b.map(t => { if (t === '-') { if (held) held.len++; return; } held = null; if (t !== '.') return held = { m: midi(t), len: 1 }; }));
};
const ready = {};
export const song = id => ready[id] ||= (s => ({
  ...s, arp: [s.arp[0], s.arp[1].split(' ').map(t => t === '.' ? -1 : +t), s.arp[2]],
  parts: Object.fromEntries(Object.entries(s.parts).map(([k, p]) => [k, { chords: p.chords.split(' ').map(chord), lead: line(p.lead) }]))
}))(SONGS[id]);
