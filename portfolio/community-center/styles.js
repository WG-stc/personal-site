

export const STYLES = {
  model: {
    background: '#f1eee6',
    fog: [700, 1900],
    hemi: ['#ffffff', '#d6d1c4', 1.45],
    sun: ['#ffffff', 3.0],
    exposure: 1.0,
    environment: false,
    explode: false,
    mat(group, m) {
      if (group === 'site' || group.startsWith('terrain')) {
        return { water: { color: '#d4dcd6', roughness: 0.4 }, terrain: { color: '#e6e3d8' }, soil: { color: '#e1ded1' },
          ground: { color: '#ebe8e0' }, ctx: { color: '#efece5' }, ctx_mass: { color: '#f3f1ec' } }[m] || { color: '#ece9e1' };
      }
      if (m === 'glass') return { color: '#e1e8e6', opacity: 0.3, roughness: 0.2 };
      if (m === 'timber' || m === 'roof_timber') return { color: '#b98a5e', roughness: 0.8 };
      if (m === 'metal' || m === 'steel') return { color: '#bdbab3', roughness: 0.7 };
      return { color: m === 'slab' || m === 'bridge' ? '#ebe8e1' : '#f6f4ef', roughness: 0.9 };
    },
    swatch: { cc: '#b98a5e', bridge: '#ebe8e1', tea: '#b98a5e', senior: '#f6f4ef', terrain: '#e6e3d8', site: '#ece9e1' },
  },
  realistic: {
    background: '#e3e8e6',
    fog: [600, 1700],
    hemi: ['#f1f5ff', '#7c8a6a', 0.6],
    sun: ['#fff1d9', 3.3],
    exposure: 0.95,
    environment: true,
    explode: false,
    mat(group, m) {
      return {
        concrete: { color: '#d7d3cb', roughness: 0.85 }, steel: { color: '#3d4042', roughness: 0.4, metalness: 0.7, env: 0.9 },
        slab: { color: '#cfcac0', roughness: 0.85 }, wall: { color: '#ece9e2', roughness: 0.8 }, brick: { color: '#8e8680', roughness: 0.9 },
        timber: { color: '#8f5a30', roughness: 0.65 }, roof_timber: { color: '#7d4b26', roughness: 0.7 },
        metal: { color: '#34373a', roughness: 0.4, metalness: 0.7, env: 1 },
        glass: { color: '#9db6b5', opacity: 0.4, roughness: 0.03, metalness: 0.2, env: 1.2 },
        bridge: { color: '#d9d4c9', roughness: 0.8 },
        terrain: { color: '#8f9a6c', roughness: 0.95 }, soil: { color: '#7f9459', roughness: 0.95 },
        water: { color: '#55716b', roughness: 0.08, metalness: 0.2, env: 1 },
        ground: { color: '#bdb9ad', roughness: 0.95 }, ctx: { color: '#d8d4cb', roughness: 0.9 }, ctx_mass: { color: '#e4e0d8', roughness: 0.9 },
      }[m] || { color: '#cccccc' };
    },
    swatch: { cc: '#8f5a30', bridge: '#d9d4c9', tea: '#7d4b26', senior: '#7f9459', terrain: '#8f9a6c', site: '#55716b' },
  },
  diagram: {
    background: '#f5f3ee',
    fog: [1100, 2600],
    hemi: ['#ffffff', '#e8e6df', 2.3],
    sun: ['#ffffff', 1.6],
    exposure: 1.0,
    environment: false,
    explode: true,
    outlines: true,
    mat(group, m) {
      if (group === 'site' || group.startsWith('terrain')) return { color: m === 'water' ? '#dfe7e3' : group.startsWith('terrain') ? '#e6e2d6' : '#efede7', roughness: 1 };
      if (m === 'glass') return { color: '#9fc3c4', opacity: 0.4 };
      const base = { cc: '#c9573c', bridge: '#d9a441', tea: '#4f8c76', senior: '#4e6f9a' }[group] || '#cccccc';
      if (m === 'roof_timber') return { color: base, opacity: 0.7, roughness: 0.9 };
      if (m === 'metal' || m === 'steel') return { color: '#3a3d3f', roughness: 0.6 };
      if (m === 'wall' || m === 'slab' || m === 'concrete' || m === 'brick') return { color: '#ffffff', roughness: 0.9 };
      return { color: base, roughness: 0.8 };
    },
    swatch: { cc: '#c9573c', bridge: '#d9a441', tea: '#4f8c76', senior: '#4e6f9a', terrain: '#e6e2d6', site: '#efede7' },
  },
};
export const EXPLODE = { roof: 14 };
