const pick = (body, rand) => {
  const pts = [...body.values()];
  return pts[Math.floor(rand() * pts.length)];
};

export const FISH_ART = {
  guppy: {
    body: { l: 14, h: 6 },
    colors: { back: '#6f8a6a', base: '#9fb08a', belly: '#d8dcc0', outline: '#2f3a34' },
    tail: { l: 8, h: 10, type: 'fan', color: '#3a78c8', edge: '#2a4f94', accent: '#5b95de' },
    dorsal: { h: 4, u0: 0.2, u1: 0.5, shape: 'back', color: '#e8913c', edge: '#b86a28' },
    anal: { h: 2, u0: 0.4, u1: 0.65, shape: 'back', color: '#a8b090', edge: '#6f7a60' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cx, cy, bl, ax, scale, rand }) {
      if (scale < 0.6) return;
      for (let i = 0; i < 3; i++) {
        const [x, y] = pick(body, rand);
        if (y <= cy - 1) put(x, y, '#4a5a48');
      }
      for (let x = Math.round(ax + bl * 0.2); x < Math.round(cx + bl * 0.15); x++) {
        if (body.has(`${x},${cy}`)) put(x, cy, 'rgba(255, 255, 255, 0.2)');
      }
    },
  },

  neon_tetra: {
    body: { l: 13, h: 5 },
    colors: { back: '#3b4f6b', base: '#8fb2c8', belly: '#e8eef0', outline: '#26303d' },
    tail: { l: 4, h: 6, type: 'fork', color: '#aebfcf', edge: '#7f93a6' },
    dorsal: { h: 2, u0: 0.35, u1: 0.55, shape: 'back', color: '#8fa3b6', edge: '#5f7286' },
    anal: { h: 2, u0: 0.4, u1: 0.65, shape: 'back', color: '#aebfcf', edge: '#7f93a6' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cx, cy, bh, bl, ax, scale }) {
      const row = bh >= 5 ? cy - 1 : cy;
      for (let x = Math.round(ax + bl * 0.15); x <= Math.round(ax + bl * 0.92); x++) {
        if (body.has(`${x},${row}`)) put(x, row, '#47e0ff');
        if (scale >= 0.6 && body.has(`${x},${row + 1}`)) put(x, row + 1, '#2a8fd0');
      }
      if (scale < 0.6) return;
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (y >= cy + 1 && x < ax + bl * 0.58) put(x, y, '#d8473f');
      }
    },
  },

  angelfish: {
    body: { l: 12, h: 11 },
    colors: { back: '#c4ccd4', base: '#e6eaee', belly: '#f6f6f2', outline: '#59616c' },
    tail: { l: 4, h: 8, type: 'fan', color: '#dfe5eb', edge: '#9aa5b3' },
    dorsal: { h: 9, u0: 0.2, u1: 0.85, shape: 'tri', color: '#dbe2e9', edge: '#8e9aa9' },
    anal: { h: 8, u0: 0.25, u1: 0.85, shape: 'tri', color: '#dbe2e9', edge: '#8e9aa9' },
    eye: { size: 1, x: 0.3, color: '#d8473f' },
    pattern({ put, has, ax, bl, cy, bh, h, maxY, scale }) {
      const width = 1;
      for (const u of [0.3, 0.62]) {
        const bx = Math.round(ax + bl * u);
        for (let w = 0; w < width; w++) {
          for (let y = 0; y < h; y++) if (has(bx + w, y)) put(bx + w, y, '#454b5a');
        }
      }
      if (scale < 0.9) return;
      const x = Math.round(ax + bl * 0.55);
      const base = maxY[x];
      if (base === undefined) return;
      for (let j = 1; j <= 6; j++) put(x, base + j, j % 3 === 0 ? '#9aa5b3' : '#dbe2e9');
    },
  },

  corydoras: {
    body: { l: 14, h: 8 },
    flatBelly: true,
    colors: { back: '#9a8060', base: '#cdb185', belly: '#e8dab8', outline: '#5a4a38' },
    tail: { l: 5, h: 7, type: 'fork', color: '#b09468', edge: '#6b5640' },
    dorsal: { h: 4, u0: 0.3, u1: 0.55, shape: 'tri', color: '#a68a62', edge: '#6b5640' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cy, bh, bl, ax, scale, rand, maxY }) {
      if (scale >= 0.5) {
        for (const key of body.keys()) {
          const [x, y] = key.split(',').map(Number);
          if (y < cy + bh * 0.1 && rand() < 0.07) put(x, y, '#5a4733');
        }
      }
      if (scale < 0.6) return;
      const snout = Math.round(ax + bl);
      const y = maxY[snout - 1] ?? cy + 1;
      put(snout, y - 1, '#6b5640');
      put(snout + 1, y, '#6b5640');
    },
  },

  betta: {
    body: { l: 13, h: 7 },
    colors: { back: '#7a1f3a', base: '#c23552', belly: '#e0607a', outline: '#3a0f1f' },
    tail: { l: 13, h: 16, type: 'flow', color: '#d6405e', edge: '#8a2040', accent: '#a63a64' },
    dorsal: { h: 5, u0: 0.3, u1: 0.65, shape: 'round', color: '#d6405e', edge: '#8a2040' },
    anal: { h: 7, u0: 0.15, u1: 0.8, shape: 'flow', color: '#d6405e', edge: '#8a2040' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, scale, rand }) {
      if (scale < 0.6) return;
      for (let i = 0; i < 6; i++) {
        const [x, y] = pick(body, rand);
        put(x, y, '#6a8fe0');
      }
    },
  },

  flowerhorn: {
    body: { l: 26, h: 17 },
    hump: 3,
    colors: { back: '#c94a5c', base: '#ea7480', belly: '#f6a9a9', outline: '#5a1f2b' },
    tail: { l: 9, h: 14, type: 'fan', color: '#e8606e', edge: '#9a3040', accent: '#f0a0a8' },
    dorsal: { h: 7, u0: 0.1, u1: 0.7, shape: 'round', color: '#e8606e', edge: '#9a3040' },
    anal: { h: 6, u0: 0.2, u1: 0.7, shape: 'round', color: '#e8606e', edge: '#9a3040' },
    eye: { size: 2, x: 0.32 },
    pattern({ put, body, cx, cy, bl, bh, scale, rand, hr }) {
      if (scale < 0.5) return;
      const big = scale >= 0.9;
      for (let i = 0; i < 3; i++) {
        const x = Math.round(cx - bl * 0.4 + i * bl * 0.17);
        for (let dx = 0; dx < (big ? 2 : 1); dx++) {
          for (let dy = 0; dy < 2; dy++) if (body.has(`${x + dx},${cy - 1 + dy}`)) put(x + dx, cy - 1 + dy, '#2b1c28');
        }
      }
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (y > cy + 2 && x < cx + bl * 0.1 && rand() < 0.1) put(x, y, '#5cc8ec');
      }
      if (hr >= 2) put(Math.round(cx + bl * 0.22), Math.round(cy - bh * 0.42 - hr * 0.8), '#ffb0b0');
    },
  },
};
