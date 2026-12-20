
export const LEVELS = [
  { id: 'R', floor: 26.5, z: 25, name: 'roof terrace' },
  { id: '3F', floor: 19.5, z: 19, name: 'third floor · offices, live room' },
  { id: '2F', floor: 14, z: 14, name: 'second floor · VIP, public office' },
  { id: '1F', floor: 8.5, z: 8, name: 'first floor · VIP, library, labs' },
  { id: 'G', floor: 0, z: 0, name: 'ground floor · car exhibition' },
  { id: 'B1', floor: -2, z: -2, name: 'basement 1 · exhibition, café, canteen' },
  { id: '−7', floor: -7, z: -7, name: 'sunken plaza' },
  ...[-12, -17, -22, -27, -32, -37, -42, -47, -52, -57].map((f) => ({ id: `${f}`.replace('-', '−'), floor: f, z: f, name: 'offices around the atrium' })),
  { id: '−64', floor: -64, z: -64, name: 'underground garden & stage' },
];
export const TOWER = { x0: -74, x1: 22, z0: -50, z1: 30, cx: -26, cz: -10 };
