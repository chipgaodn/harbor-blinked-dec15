// The three harbors and the pool of quiet lies each one tells. A difference is a toggle the
// right-hand picture flips: the scene painter asks `flipped(id)` and draws the other version.
// Centres are in panel coordinates (590 x 500); radius is how close a click must land.

export const PANEL = { width: 590, height: 500 };

export const DIFFERENCES = {
  moon:       { x: 80,  y: 66,  r: 42, label: 'the moon changed its mind' },
  lantern:    { x: 296, y: 104, r: 36, label: 'a red lantern went missing' },
  gull:       { x: 398, y: 118, r: 36, label: 'one gull too many' },
  flag:       { x: 543, y: 136, r: 34, label: 'the lighthouse flag' },
  smoke:      { x: 136, y: 172, r: 38, label: 'chimney smoke, or none' },
  clock:      { x: 214, y: 214, r: 38, label: 'the clock tells another hour' },
  window:     { x: 356, y: 262, r: 34, label: 'a window went dark' },
  sign:       { x: 472, y: 322, r: 40, label: 'the tea sign lies' },
  awning:     { x: 302, y: 340, r: 44, label: 'the middle awning changed colour' },
  fruit:      { x: 142, y: 372, r: 42, label: 'oranges became apples' },
  cat:        { x: 86,  y: 390, r: 42, label: 'the dock cat vanished' },
  barrel:     { x: 548, y: 428, r: 36, label: 'a barrel lost its stripes' },
  sail:       { x: 474, y: 446, r: 42, label: 'the sail turned coral' },
  reflection: { x: 252, y: 474, r: 38, label: 'a reflection with no lantern' },
};

export const LEVELS = [
  {
    name: 'Lantern Harbor', time: 150, radius: 1,
    diffs: ['moon', 'lantern', 'clock', 'awning', 'cat', 'sail', 'sign'],
    palette: {
      sky: ['#16265c', '#2b4a8f', '#e8875a'], hill: '#1d2f57', town: '#26386b', roof: '#17264d',
      water: ['#1b3a6e', '#0e2148'], dock: '#4a3220', glow: '#ffd98a',
    },
  },
  {
    name: 'Moonmarket', time: 135, radius: 0.92,
    diffs: ['lantern', 'window', 'gull', 'flag', 'fruit', 'cat', 'reflection', 'clock'],
    palette: {
      sky: ['#1c1440', '#3d256e', '#8f4a7a'], hill: '#241a4d', town: '#2e2160', roof: '#1a1240',
      water: ['#2a1e5e', '#150f38'], dock: '#3d2a1e', glow: '#ffc4e0',
    },
  },
  {
    name: 'First Light Ferry', time: 120, radius: 0.85,
    diffs: ['moon', 'smoke', 'awning', 'window', 'sail', 'sign', 'gull', 'barrel', 'reflection'],
    palette: {
      sky: ['#3a4a8f', '#c96a7a', '#ffb36b'], hill: '#3d3a63', town: '#4a4470', roof: '#2e2a52',
      water: ['#4a5a96', '#2a3468'], dock: '#5a3d24', glow: '#ffe3a8',
    },
  },
];
