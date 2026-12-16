// Aetheris VX v2.3 — 18 Sculpted Next-Gen Themes (Flagship Modes + Vibrant Dual-Tone Gallery)
window.AetherisThemes = (() => {
  function makeDarkTheme(id, name, desc, bg0, s1, s2, accent1, accent2, textMain = '#f0f7ff', textDim = '#8ca3c4') {
    return {
      id, name, desc, light: false,
      titlebar: { color: bg0, symbolColor: textDim },
      swatch: `linear-gradient(135deg, ${accent1} 0%, ${accent1} 48%, ${bg0} 52%, ${s2} 100%)`,
      vars: {
        '--bg-void': bg0, '--bg-rail': `${bg0}ee`, '--surface-0': bg0,
        '--surface-1': `linear-gradient(158deg, ${s1} 0%, ${bg0} 100%)`,
        '--surface-2': `linear-gradient(155deg, ${s2} 0%, ${s1} 100%)`,
        '--surface-cap': `linear-gradient(180deg, ${s2} 0%, ${s1} 100%)`,
        '--surface-well': `linear-gradient(180deg, ${bg0} 0%, ${s1} 100%)`,
        '--surface-glass': `${bg0}e6`,
        '--surface-console': `linear-gradient(180deg, ${s2}ee 0%, ${bg0}f5 100%)`,
        '--border-subtle': `${accent1}24`, '--border-hard': `${accent1}42`, '--border-strong': `${accent1}9e`,
        '--rim-top': 'rgba(255,255,255,0.2)', '--rim-bot': 'rgba(0,0,0,0.84)', '--shadow-deep': 'rgba(0,0,0,0.75)',
        '--accent-1': accent1, '--accent-2': accent2,
        '--accent-grad': `linear-gradient(135deg, ${accent1} 0%, ${accent2} 100%)`,
        '--glow-1': `${accent1}5c`, '--glow-2': `${accent2}44`,
        '--text-main': textMain, '--text-dim': textDim, '--text-inv': '#050a12',
        '--shard-a': accent1, '--shard-b': accent2
      }
    };
  }

  function makeLightTheme(id, name, desc, bg0, s1, s2, accent1, accent2) {
    return {
      id, name, desc, light: true,
      titlebar: { color: bg0, symbolColor: '#4e6380' },
      swatch: `linear-gradient(135deg, #ffffff 0%, ${s1} 45%, ${accent1} 100%)`,
      vars: {
        '--bg-void': bg0, '--bg-rail': `${s1}f2`, '--surface-0': s1,
        '--surface-1': `linear-gradient(158deg, #ffffff 0%, ${s1} 100%)`,
        '--surface-2': `linear-gradient(155deg, #ffffff 0%, ${s2} 100%)`,
        '--surface-cap': `linear-gradient(180deg, #ffffff 0%, ${s2} 100%)`,
        '--surface-well': `linear-gradient(180deg, ${s2} 0%, ${s1} 100%)`,
        '--surface-glass': '#f6faffeb',
        '--surface-console': `linear-gradient(180deg, #fffffff2 0%, ${s2}f8 100%)`,
        '--border-subtle': `${accent1}24`, '--border-hard': `${accent1}42`, '--border-strong': `${accent1}99`,
        '--rim-top': 'rgba(255,255,255,0.96)', '--rim-bot': 'rgba(110,140,180,0.38)', '--shadow-deep': 'rgba(24,52,96,0.18)',
        '--accent-1': accent1, '--accent-2': accent2,
        '--accent-grad': `linear-gradient(135deg, ${accent1} 0%, ${accent2} 100%)`,
        '--glow-1': `${accent1}45`, '--glow-2': `${accent2}33`,
        '--text-main': '#0b182c', '--text-dim': '#4c6486', '--text-inv': '#ffffff',
        '--shard-a': accent1, '--shard-b': accent2
      }
    };
  }

  const LIST = [
    // 5 Flagship Modes
    makeDarkTheme('obsidian-forge',    'Obsidian Forge',    'Machined Carbon & Electric Cyan',      '#050811', '#11192b', '#1b2742', '#00e5ff', '#8b5cf6'),
    makeDarkTheme('amoled-void',       'AMOLED Pure Black', 'Zero-Light Pitch Black & Neon Ice',    '#000000', '#0a0d14', '#141a26', '#38bdf8', '#818cf8'),
    makeDarkTheme('dark-slate',        'Dark Slate Pro',    'Studio Slate & Cool Cobalt',           '#0e131d', '#182130', '#233046', '#60a5fa', '#38bdf8'),
    makeLightTheme('cryo-frost',       'Cryo Frost (Light)','Sculpted Ceramic & Glacier Blue',      '#dde7f4', '#eff5fc', '#d5e4f6', '#0070f3', '#6d28d9'),
    { id: 'adaptive', name: 'Adaptive System', desc: 'Follows Windows Light / Dark Mode', adaptive: true, swatch: 'linear-gradient(135deg, #e8f2ff 0%, #60a5fa 50%, #0b1324 51%, #050811 100%)' },

    // 13 Vibrant Single & Dual-Tone Themes (18 Total!)
    makeDarkTheme('aether-prism',      'Aether Prism',      'Cosmic Indigo & Holographic Magenta',  '#080314', '#180d36', '#2a175a', '#f472ff', '#22d3ee', '#fbf4ff', '#baa2db'),
    makeDarkTheme('solaris-gold',      'Solaris Gold',      'Brushed Titanium & Liquid Amber',      '#0b0804', '#1c150b', '#2f2312', '#ffc247', '#ff6b2b', '#fff9ee', '#cbb590'),
    makeDarkTheme('emerald-cybercore', 'Emerald Cybercore', 'Stealth Alloy & Matrix Jade',          '#030b08', '#0c2119', '#14362a', '#10f5a0', '#00c4ff', '#edfff8', '#83baa4'),
    makeDarkTheme('crimson-ember',     'Crimson Ember',     'Volcanic Ash & Molten Scarlet',        '#110508', '#240c13', '#39131e', '#ff4769', '#ff7b3b', '#fff1f4', '#cfa0ac'),
    makeDarkTheme('sunset-coral',      'Sunset Coral',      'Warm Espresso & Tangerine Coral',      '#120906', '#26140d', '#3b2015', '#ff7a45', '#ffb84d', '#fff6f0', '#d1aa94'),
    makeDarkTheme('royal-sapphire',    'Royal Sapphire',    'Deep Marine & Electric Ultramarine',   '#040917', '#0c1836', '#152754', '#3b82f6', '#06b6d4'),
    makeDarkTheme('violet-nebula',     'Violet Nebula',     'Deep Plum & Luminous Orchid',          '#0c0618', '#1c0f36', '#2e1a54', '#a855f7', '#ec4899', '#faf5ff', '#b9a3d6'),
    makeDarkTheme('ocean-teal',        'Ocean Teal',        'Abyssal Trench & Aqua Cyan',           '#030e12', '#0a222a', '#123744', '#14b8a6', '#38bdf8', '#eefffe', '#87bac2'),
    makeDarkTheme('jade-forest',       'Jade Forest',       'Pine Shadow & Vivid Emerald',          '#050e07', '#0f2414', '#193b21', '#22c55e', '#84cc16', '#f2fff5', '#8eb897'),
    makeDarkTheme('amber-copper',      'Amber Copper',      'Smoked Bronze & Burnished Copper',     '#100a06', '#241810', '#38261a', '#d97706', '#f59e0b', '#fff8f0', '#c7ad95'),
    makeDarkTheme('rose-quartz',       'Rose Quartz',       'Velvet Plum & Neon Rose',              '#120610', '#260e22', '#3c1736', '#f43f8e', '#c084fc', '#fff2f8', '#cca0bc'),
    makeDarkTheme('arctic-cobalt',     'Arctic Cobalt',     'Nordic Night & Frost Indigo',          '#070b18', '#121c38', '#1d2d57', '#6366f1', '#22d3ee'),
    makeDarkTheme('neon-lime',         'Neon Lime',         'Stealth Charcoal & Volt Lime',         '#080c05', '#151f0e', '#223316', '#a3e635', '#10b981', '#f7ffed', '#9cb588'),
    makeLightTheme('pearl-rose',       'Pearl Blossom',     'Light Porcelain & Coral Rose',         '#f4e8ef', '#fdf5f9', '#ebd5e2', '#e11d48', '#9333ea')
  ];

  function resolve(id) {
    if (id === 'adaptive') {
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      return LIST.find(t => t.id === (prefersLight ? 'cryo-frost' : 'obsidian-forge'));
    }
    return LIST.find(t => t.id === id) || LIST[0];
  }

  function apply(id) {
    const theme = resolve(id);
    const root = document.documentElement;
    root.setAttribute('data-theme', theme.id);
    if (theme.vars) {
      for (const [k, v] of Object.entries(theme.vars)) root.style.setProperty(k, v);
    }
    return theme;
  }

  return { LIST, resolve, apply };
})();
