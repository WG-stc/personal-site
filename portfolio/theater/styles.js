

const CTX = {
  ground: '#e9e8e3', road: '#e2e1dc', ctx: '#efeeea', ctx_dark: '#d9d8d3', ctx_roof: '#e3e2dd', brick: '#e8e4de', ctx_glass: '#e4ebed',
};

export const STYLES = {
  model: {
    background: '#f2f1ed',
    fog: [600, 1600],
    hemi: ['#ffffff', '#d4d1c9', 1.45],
    sun: ['#ffffff', 3.0],
    exposure: 1.0,
    environment: false,
    explode: false,
    mat(group, m) {
      if (group === 'site') return { color: CTX[m] || '#efeeea', roughness: 0.95, opacity: m === 'ctx_glass' ? 0.5 : 1 };
      return {
        white: { color: '#f6f5f1' }, concrete: { color: '#eceae5' }, alu: { color: '#f7f7f4' },
        glass: { color: '#e2eaec', opacity: 0.32, roughness: 0.2 }, steel: { color: '#b9b8b3', roughness: 0.7 },
        truss: { color: '#3f6b4f', roughness: 0.7 }, stage: { color: '#d9d8d3' }, seat: { color: '#e4e2dc' },
        wood: { color: '#e9e6df' }, wood_dark: { color: '#dedbd4' }, rig: { color: '#c4c3be' },
      }[m];
    },
    swatch: { structure: '#3f6b4f', roof: '#3f6b4f', panels: '#f7f7f4', glazing: '#e2eaec', walls: '#f6f5f1', slab: '#eceae5', circulation: '#b9b8b3', interior: '#e9e6df', site: '#efeeea' },
  },
  realistic: {
    background: '#dfe5e8',
    fog: [500, 1500],
    hemi: ['#eef4ff', '#8a8a80', 0.6],
    sun: ['#fff0d8', 3.4],
    exposure: 0.95,
    environment: true,
    explode: false,
    mat(group, m) {
      if (group === 'site') {
        return {
          ground: { color: '#b9b8b0' }, road: { color: '#8f8f8c', roughness: 0.9 },
          ctx: { color: '#d8d5cd' }, ctx_dark: { color: '#55534f' }, ctx_roof: { color: '#6d6460' },
          brick: { color: '#9b6a55' }, ctx_glass: { color: '#8fa6ad', opacity: 0.55, roughness: 0.05, env: 1 },
        }[m];
      }
      return {
        white: { color: '#ebe9e3', roughness: 0.75 }, concrete: { color: '#c9c5bd', roughness: 0.85 },
        alu: { color: '#f1f1ee', roughness: 0.4, metalness: 0.35, env: 0.7 },
        glass: { color: '#9fbac1', opacity: 0.4, roughness: 0.03, metalness: 0.2, env: 1.2 },
        steel: { color: '#36393b', roughness: 0.35, metalness: 0.8, env: 1 },
        truss: { color: '#244a33', roughness: 0.45, metalness: 0.5, env: 0.8 },
        stage: { color: '#2b2b2d', roughness: 0.8 }, seat: { color: '#8e2329', roughness: 0.85 },
        wood: { color: '#a8703f', roughness: 0.65 }, wood_dark: { color: '#6e4429', roughness: 0.7 },
        rig: { color: '#3c3e40', roughness: 0.5, metalness: 0.6, env: 0.8 },
      }[m];
    },
    swatch: { structure: '#244a33', roof: '#244a33', panels: '#f1f1ee', glazing: '#9fbac1', walls: '#ebe9e3', slab: '#c9c5bd', circulation: '#36393b', interior: '#a8703f', site: '#9b6a55' },
  },
  diagram: {
    background: '#f7f7f4',
    fog: [900, 2400],
    hemi: ['#ffffff', '#e8e8e2', 2.3],
    sun: ['#ffffff', 1.6],
    exposure: 1.0,
    environment: false,
    explode: true,
    outlines: true,
    mat(group, m) {
      if (group === 'site') return { color: '#f0f0ec', roughness: 1, opacity: m === 'ctx_glass' ? 0.4 : 1 };
      const byGroup = {
        structure: { color: '#e05a33', roughness: 0.7 },
        roof: { color: '#3f7d5a', roughness: 0.7 },
        panels: { color: '#9fb6c4', roughness: 0.8 },
        walls: m === 'concrete' ? { color: '#8c8c86', roughness: 0.9 } : { color: '#ffffff', roughness: 0.9 },
        slab: { color: '#d4d4cf', roughness: 0.9 },
        circulation: { color: '#f0bd3f', roughness: 0.7 },
        interior: m === 'seat' ? { color: '#b04a8a' } : { color: '#c993bd', roughness: 0.8 },
      }[group];
      if (byGroup) return byGroup;
      if (group === 'glazing') return m === 'glass' ? { color: '#57b0c9', opacity: 0.4 } : { color: '#2f6d80', roughness: 0.6 };
      return { color: '#cccccc' };
    },
    swatch: { structure: '#e05a33', roof: '#3f7d5a', panels: '#9fb6c4', glazing: '#57b0c9', walls: '#8c8c86', slab: '#d4d4cf', circulation: '#f0bd3f', interior: '#c993bd', site: '#f0f0ec' },
  },
};
export const EXPLODE = { roof: 32, panels: 20 };
