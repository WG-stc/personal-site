



const SITE_MODEL = { water: '#d3d8db', road: '#e4e4e1', grass: '#e1e3dc', ground: '#e8e8e5', ctx: '#efefec', pier: '#dededa', rail: '#b9bbbe' };

export const STYLES = {

  model: {
    background: '#ecedef',
    fog: [900, 2200],
    hemi: ['#ffffff', '#cfd2d8', 1.45],
    sun: ['#ffffff', 2.9],
    exposure: 1.0,
    environment: false,
    mat(group, m) {
      if (group === 'site' || group === 'ground') return { color: SITE_MODEL[m] || '#e8e8e5', roughness: m === 'water' ? 0.35 : 0.95 };
      if (m === 'glass') return { color: '#d6e0ec', opacity: 0.28, roughness: 0.1 };
      if (m === 'frame' || m === 'rail' || m === 'metal') return { color: '#9da2aa', roughness: 0.6 };
      if (m === 'brick') return { color: '#e3ded6', roughness: 0.9 };
      if (m === 'column') return { color: '#c9ccd2', roughness: 0.9 };
      return { color: m === 'slab' ? '#e9e9e6' : '#f7f7f5', roughness: 0.85 };
    },
    swatch: { hall: '#f7f7f5', tower: '#c9ccd2', kiosk: '#e9e9e6', ground: '#e1e3dc', site: '#efefec' },
  },

  realistic: {
    background: '#d9dde0',
    fog: [700, 2000],
    hemi: ['#eef3ff', '#7d8580', 0.65],
    sun: ['#fff3e2', 3.2],
    exposure: 0.95,
    environment: true,
    mat(group, m) {
      return {
        slab: { color: '#d9d8d3', roughness: 0.85 }, wall: { color: '#f2f2ef', roughness: 0.35, metalness: 0.15, env: 0.6 },
        inner: { color: '#e7e3dc', roughness: 0.85 }, glass: { color: '#9fb6c8', opacity: 0.32, roughness: 0.04, metalness: 0.1, env: 1.2 },
        frame: { color: '#4c5058', roughness: 0.35, metalness: 0.7, env: 0.9 }, brick: { color: '#c9b9a3', roughness: 0.85 },
        rail: { color: '#3e4249', roughness: 0.35, metalness: 0.7, env: 0.9 }, column: { color: '#b9b8b3', roughness: 0.9 },
        kiosk: { color: '#eeeeeb', roughness: 0.4, metalness: 0.1, env: 0.5 }, metal: { color: '#8b9098', roughness: 0.35, metalness: 0.7, env: 0.9 },
        timber: { color: '#9a7350', roughness: 0.7 },
        water: { color: '#5f6a6c', roughness: 0.08, metalness: 0.2, env: 1.0 }, road: { color: '#9d9e9c', roughness: 0.95 },
        grass: { color: '#7f9468', roughness: 0.95 }, ground: { color: '#b9b6ad', roughness: 0.95 }, ctx: { color: '#d9dadc', roughness: 0.9 },
        pier: { color: '#a59d90', roughness: 0.9 },
      }[m] || { color: '#cccccc' };
    },
    swatch: { hall: '#f2f2ef', tower: '#b9b8b3', kiosk: '#eeeeeb', ground: '#7f9468', site: '#d9dadc' },
  },

  diagram: {
    background: '#f3f3f0',
    fog: [900, 2200],
    hemi: ['#ffffff', '#d8dbe4', 1.5],
    sun: ['#ffffff', 2.4],
    exposure: 1.0,
    environment: false,
    mat(group, m) {
      if (group === 'site' || group === 'ground') return { color: m === 'water' ? '#e3e6ee' : '#f0f0ee', roughness: 0.95 };
      if (m === 'glass') return { color: group === 'tower' ? '#3c53b8' : '#a9b7ef', opacity: 0.35 };
      const base = { hall: '#8fa3ef', tower: '#2f45a8', kiosk: '#9a9da6' }[group] || '#cccccc';
      if (m === 'frame' || m === 'rail' || m === 'metal') return { color: '#2a2d35', roughness: 0.6 };
      if (m === 'column') return { color: '#1d2a6e', roughness: 0.8 };
      if (m === 'slab') return { color: group === 'tower' ? '#5b6ccc' : '#c3cdf5', roughness: 0.85 };
      return { color: base, roughness: 0.85 };
    },
    swatch: { hall: '#8fa3ef', tower: '#2f45a8', kiosk: '#9a9da6', ground: '#f0f0ee', site: '#f0f0ee' },
  },
};
