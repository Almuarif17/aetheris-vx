// Aetheris VX — Lightweight Real QR Code SVG Generator (Byte Mode, Error Correction L)
// Generates real scannable QR codes for LAN Wi-Fi File Transfer with zero external dependencies!

window.AetherisQR = (() => {
  // Minimal Reed-Solomon over GF(256) with primitive poly 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  }
  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }
  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }
  function rsEncode(data, ecCount) {
    const gen = rsGenPoly(ecCount);
    const out = new Uint8Array(data.length + ecCount);
    out.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = out[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          out[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return out.slice(data.length);
  }

  // Versions 1-4 EC-L parameters: [totalCodewords, ecPerBlock, alignmentCenters]
  const VERSIONS = [
    null,
    { size: 21, dataCW: 19, ecCW: 7,  align: [] },
    { size: 25, dataCW: 34, ecCW: 10, align: [6, 18] },
    { size: 29, dataCW: 55, ecCW: 15, align: [6, 22] },
    { size: 33, dataCW: 80, ecCW: 20, align: [6, 26] }
  ];

  function encodeText(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    while (ver <= 4 && bytes.length + 3 > VERSIONS[ver].dataCW) ver++;
    if (ver > 4) ver = 4;
    const cfg = VERSIONS[ver];
    const maxBytes = cfg.dataCW - 2;
    const payload = bytes.slice(0, maxBytes);

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(payload.length, 8);
    for (const b of payload) pushBits(b, 8);
    // Terminator
    const capBits = cfg.dataCW * 8;
    for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const pads = [0xec, 0x11];
    let pi = 0;
    while (bits.length < capBits) {
      pushBits(pads[pi++ & 1], 8);
    }

    const dataCW = new Uint8Array(cfg.dataCW);
    for (let i = 0; i < cfg.dataCW; i++) {
      let v = 0;
      for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
      dataCW[i] = v;
    }
    const ecCW = rsEncode(dataCW, cfg.ecCW);
    const allCW = new Uint8Array(cfg.dataCW + cfg.ecCW);
    allCW.set(dataCW);
    allCW.set(ecCW, cfg.dataCW);

    const size = cfg.size;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const reserved = Array.from({ length: size }, () => new Uint8Array(size));

    function setMod(r, c, val, isRes = true) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = val ? 1 : 0;
      if (isRes) reserved[r][c] = 1;
    }

    function finder(r0, c0) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark = inside && (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          );
          setMod(r0 + r, c0 + c, dark);
        }
      }
    }
    finder(0, 0);
    finder(0, size - 7);
    finder(size - 7, 0);

    // Alignment
    if (cfg.align.length >= 2) {
      const p = cfg.align[1];
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const dark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
          setMod(p + r, p + c, dark);
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }
    // Dark module
    setMod(size - 8, 8, 1);

    // Reserve format areas
    for (let i = 0; i <= 8; i++) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = 1;
      reserved[size - 1 - i][8] = 1;
    }

    // Place data bits with mask 0 ((r + c) % 2 === 0)
    const bitStream = [];
    for (const cw of allCW) {
      for (let b = 7; b >= 0; b--) bitStream.push((cw >> b) & 1);
    }
    let bi = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = up ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!reserved[r][c]) {
            const bit = bi < bitStream.length ? bitStream[bi++] : 0;
            const masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
            grid[r][c] = masked;
          }
        }
      }
      up = !up;
    }

    // Format string for EC-L (01) + Mask 0 (000) => 111011111000100 (0x77C4)
    const fmt = 0x77c4;
    const fmtCoords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const fmtCoords2 = [
      [size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],
      [8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      grid[fmtCoords1[i][0]][fmtCoords1[i][1]] = bit;
      grid[fmtCoords2[i][0]][fmtCoords2[i][1]] = bit;
    }

    return grid;
  }

  function toSvg(text, px = 180) {
    const grid = encodeText(text);
    const n = grid.length;
    const quiet = 3;
    const total = n + quiet * 2;
    let rects = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${px}" height="${px}" shape-rendering="crispEdges">
      <rect width="${total}" height="${total}" rx="2" fill="#f5fbff"/>
      <g fill="#08101e">${rects}</g>
    </svg>`;
  }

  return { toSvg };
})();
